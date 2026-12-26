"use server";

import { revalidatePath } from "next/cache";
import { categorySchema, serviceSchema } from "../schemas/service.schema";
import {
  saveCategory,
  saveService,
  setCategoryStatus,
  setServiceStatus,
} from "../services/services.service";
import type {
  CategoryFormState,
  ServiceFormState,
} from "../types/service.types";

function readNumber(value: FormDataEntryValue | null, fallback = 0) {
  if (value === null || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export async function saveServiceAction(
  _previous: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  const parsed = serviceSchema.safeParse({
    id: formData.get("id") || undefined,
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    pricing_type: formData.get("pricing_type"),
    base_price:
      formData.get("base_price") === "" || formData.get("base_price") === null
        ? null
        : readNumber(formData.get("base_price")),
    duration_minutes: readNumber(formData.get("duration_minutes"), Number.NaN),
    buffer_minutes: readNumber(formData.get("buffer_minutes"), 0),
    image_url: formData.get("image_url"),
    requires_consultation: formData.get("requires_consultation") === "on",
    specialist_ids: formData.getAll("specialist_ids").map(String),
  });

  if (!parsed.success)
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: parsed.error.flatten().fieldErrors,
    };

  try {
    const serviceId = await saveService(parsed.data);

    revalidatePath("/workspace/services");
    revalidatePath(`/workspace/services/${serviceId}/edit`);
    revalidatePath("/services");

    return {
      success: true,
      message: "Servicio guardado correctamente.",
      serviceId,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No se pudo guardar el servicio.",
    };
  }
}

export async function toggleServiceAction(id: string, active: boolean) {
  await setServiceStatus(id, active);

  revalidatePath("/workspace/services");
  revalidatePath("/services");
}

export async function saveCategoryAction(
  _previous: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    description: formData.get("description"),
    sort_order: readNumber(formData.get("sort_order"), 0),
  });

  if (!parsed.success)
    return {
      success: false,
      message: "Revisa los campos de la categoría.",
      errors: parsed.error.flatten().fieldErrors,
    };

  try {
    await saveCategory(parsed.data);

    revalidatePath("/workspace/services/categories");
    revalidatePath("/workspace/services");
    revalidatePath("/services");

    return { success: true, message: "Categoría guardada correctamente." };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No se pudo guardar la categoría.",
    };
  }
}

export async function toggleCategoryAction(id: string, active: boolean) {
  await setCategoryStatus(id, active);

  revalidatePath("/workspace/services/categories");
  revalidatePath("/workspace/services");
  revalidatePath("/services");
}
