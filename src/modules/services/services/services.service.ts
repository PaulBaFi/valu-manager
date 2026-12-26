import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import type { CategoryInput, ServiceInput } from "../schemas/service.schema";
import type {
  ServiceFormOptions,
  ServiceListItem,
  ServiceSpecialistOption,
} from "../types/service.types";

function makeSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getServices(
  search = "",
  status: "all" | "active" | "inactive" = "all",
  categoryId = "all",
): Promise<ServiceListItem[]> {
  await requirePermission("services.view");

  const db = await createClient();
  let query = db.from("services").select("*").order("name");

  if (status === "active") query = query.eq("is_active", true);
  if (status === "inactive") query = query.eq("is_active", false);
  if (categoryId !== "all") query = query.eq("category_id", categoryId);

  const term = search.trim().replace(/[,%()]/g, " ");

  if (term)
    query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%`);

  const { data, error } = await query;
  if (error) throw new Error("No se pudieron consultar los servicios.");

  const rows = data ?? [];
  if (!rows.length) return [];

  const categoryIds = [
    ...new Set(
      rows
        .map((row) => row.category_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const serviceIds = rows.map((row) => row.id);

  const [categories, assignments] = await Promise.all([
    db.from("service_categories").select("id,name").in("id", categoryIds),
    db
      .from("specialist_services")
      .select("service_id,specialist_id,is_active")
      .in("service_id", serviceIds)
      .eq("is_active", true),
  ]);

  if (categories.error || assignments.error)
    throw new Error("No se pudieron cargar las relaciones de los servicios.");

  const specialistIds = [
    ...new Set((assignments.data ?? []).map((item) => item.specialist_id)),
  ];

  const specialistsResult = await db
    .from("specialists")
    .select("id,first_name,last_name")
    .in("id", specialistIds);

  if (specialistsResult.error)
    throw new Error("No se pudieron cargar los especialistas habilitados.");

  const categoryMap = new Map(
    (categories.data ?? []).map((item) => [item.id, item.name]),
  );

  const specialistMap = new Map(
    (specialistsResult.data ?? []).map((item) => [item.id, item]),
  );

  return rows.map((row) => ({
    ...row,
    categoryName: row.category_id
      ? (categoryMap.get(row.category_id) ?? "Sin categoría")
      : "Sin categoría",
    specialists: (assignments.data ?? [])
      .filter((item) => item.service_id === row.id)
      .map((item) => specialistMap.get(item.specialist_id))
      .filter((item): item is ServiceSpecialistOption => Boolean(item)),
  }));
}

export async function getServiceFormOptions(): Promise<ServiceFormOptions> {
  await requirePermission("services.manage");

  const db = await createClient();
  const [categories, specialists] = await Promise.all([
    db
      .from("service_categories")
      .select("id,name")
      .eq("is_active", true)
      .order("sort_order")
      .order("name"),
    db
      .from("specialists")
      .select("id,first_name,last_name")
      .eq("is_active", true)
      .order("first_name"),
  ]);

  if (categories.error || specialists.error)
    throw new Error("No se pudieron cargar las opciones del formulario.");

  return {
    categories: categories.data ?? [],
    specialists: specialists.data ?? [],
  };
}

export async function getServiceDetail(id: string) {
  await requirePermission("services.view");

  const db = await createClient();
  const [serviceResult, assignedResult] = await Promise.all([
    db.from("services").select("*").eq("id", id).maybeSingle(),
    db
      .from("specialist_services")
      .select("specialist_id")
      .eq("service_id", id)
      .eq("is_active", true),
  ]);

  if (serviceResult.error || assignedResult.error)
    throw new Error("No se pudo cargar el servicio.");

  if (!serviceResult.data) return null;

  return {
    service: serviceResult.data,
    specialistIds: (assignedResult.data ?? []).map(
      (item) => item.specialist_id,
    ),
  };
}

export async function saveService(input: ServiceInput) {
  await requirePermission("services.manage");

  const db = await createClient();
  const slug = makeSlug(input.name);

  let duplicateQuery = db.from("services").select("id").eq("slug", slug);
  if (input.id) duplicateQuery = duplicateQuery.neq("id", input.id);

  const { data: duplicate, error: duplicateError } =
    await duplicateQuery.maybeSingle();

  if (duplicateError)
    throw new Error("No se pudo validar el nombre del servicio.");

  if (duplicate)
    throw new Error(
      "Ya existe un servicio con ese nombre. Usa una denominación diferente.",
    );

  const values = {
    category_id: input.category_id,
    name: input.name,
    slug,
    description: input.description || null,
    pricing_type: input.pricing_type,
    base_price:
      input.pricing_type === "fixed" ? input.base_price : input.base_price,
    duration_minutes: input.duration_minutes,
    buffer_minutes: input.buffer_minutes,
    image_url: input.image_url || null,
    requires_consultation: input.requires_consultation,
  };

  const saved = input.id
    ? await db
        .from("services")
        .update(values)
        .eq("id", input.id)
        .select("id")
        .single()
    : await db.from("services").insert(values).select("id").single();

  if (saved.error)
    throw new Error(
      "No se pudo guardar el servicio. Verifica que la categoría siga activa.",
    );

  const serviceId = saved.data.id;

  const { error: deleteError } = await db
    .from("specialist_services")
    .delete()
    .eq("service_id", serviceId);

  if (deleteError)
    throw new Error(
      "El servicio se guardó, pero no se pudieron actualizar sus especialistas.",
    );

  if (input.specialist_ids.length) {
    const { error } = await db.from("specialist_services").insert(
      input.specialist_ids.map((specialist_id) => ({
        service_id: serviceId,
        specialist_id,
        is_active: true,
      })),
    );

    if (error)
      throw new Error(
        "El servicio se guardó, pero falló la asignación de especialistas.",
      );
  }

  return serviceId;
}

export async function setServiceStatus(id: string, active: boolean) {
  await requirePermission("services.manage");

  const db = await createClient();
  const { data, error } = await db
    .from("services")
    .update({ is_active: active })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data)
    throw new Error("No se pudo actualizar el estado del servicio.");
}

export async function getCategories() {
  await requirePermission("services.view");

  const db = await createClient();
  const { data, error } = await db
    .from("service_categories")
    .select("*")
    .order("sort_order")
    .order("name");

  if (error) throw new Error("No se pudieron consultar las categorías.");
  return data ?? [];
}

export async function saveCategory(input: CategoryInput) {
  await requirePermission("services.manage");

  const db = await createClient();
  const slug = makeSlug(input.name);

  let duplicateQuery = db
    .from("service_categories")
    .select("id")
    .eq("slug", slug);

  if (input.id) duplicateQuery = duplicateQuery.neq("id", input.id);

  const { data: duplicate, error: duplicateError } =
    await duplicateQuery.maybeSingle();

  if (duplicateError) throw new Error("No se pudo validar la categoría.");
  if (duplicate) throw new Error("Ya existe una categoría con ese nombre.");

  const values = {
    name: input.name,
    slug,
    description: input.description || null,
    sort_order: input.sort_order,
  };

  const result = input.id
    ? await db
        .from("service_categories")
        .update(values)
        .eq("id", input.id)
        .select("id")
        .single()
    : await db.from("service_categories").insert(values).select("id").single();

  if (result.error) throw new Error("No se pudo guardar la categoría.");

  return result.data.id;
}

export async function setCategoryStatus(id: string, active: boolean) {
  await requirePermission("services.manage");

  const db = await createClient();

  const { data, error } = await db
    .from("service_categories")
    .update({ is_active: active })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) throw new Error("No se pudo actualizar la categoría.");
}

export async function getPublicCatalog() {
  // La consulta privilegiada se limita a campos del catálogo público y solo filas activas.
  const db = createAdminClient();
  const [categories, services] = await Promise.all([
    db
      .from("service_categories")
      .select("id,name,slug,description,sort_order")
      .eq("is_active", true)
      .order("sort_order"),
    db
      .from("services")
      .select(
        "id,category_id,name,slug,description,pricing_type,base_price,duration_minutes,buffer_minutes,image_url,requires_consultation",
      )
      .eq("is_active", true)
      .order("name"),
  ]);

  if (categories.error || services.error)
    throw new Error("No se pudo cargar el catálogo público.");

  return (categories.data ?? [])
    .map((category) => ({
      ...category,
      services: (services.data ?? []).filter(
        (service) => service.category_id === category.id,
      ),
    }))
    .filter((category) => category.services.length > 0);
}
