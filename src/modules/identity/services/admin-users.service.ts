import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

import type { AdminUser, AdminUsersResult } from "../types/admin-users.types";

interface GetAdminUsersInput {
  search?: string;
  page?: number;
  pageSize?: number;
}

interface ProfileRecord {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  is_active: boolean;
}

interface RoleRecord {
  user_id: string;
  roles: {
    name: string;
    code: string;
  } | null;
}

const DEFAULT_PAGE_SIZE = 10;
const AUTH_PAGE_SIZE = 100;

async function assertUsersViewPermission(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
): Promise<void> {
  const { data: assignments, error: assignmentsError } = await admin
    .from("user_roles")
    .select("role_id")
    .eq("user_id", userId);

  if (assignmentsError) {
    throw new Error("No se pudieron verificar tus permisos.");
  }

  const roleIds = (assignments ?? []).map((item) => item.role_id);

  if (roleIds.length === 0) {
    throw new Error("No tienes permiso para consultar usuarios.");
  }

  const { data: roleRecords, error: rolesError } = await admin
    .from("roles")
    .select("code")
    .in("id", roleIds);

  if (rolesError) {
    throw new Error("No se pudieron verificar tus permisos.");
  }

  // El administrador tiene acceso total.
  if ((roleRecords ?? []).some((role) => role.code === "admin")) {
    return;
  }

  const { data: rolePermissions, error: rolePermissionsError } = await admin
    .from("role_permissions")
    .select("permission_id")
    .in("role_id", roleIds);

  if (rolePermissionsError) {
    throw new Error("No se pudieron verificar tus permisos.");
  }

  const permissionIds = (rolePermissions ?? []).map(
    (item) => item.permission_id,
  );

  if (permissionIds.length === 0) {
    throw new Error("No tienes permiso para consultar usuarios.");
  }

  const { data: permission, error: permissionError } = await admin
    .from("permissions")
    .select("id")
    .eq("code", "users.view")
    .in("id", permissionIds)
    .maybeSingle();

  if (permissionError || !permission) {
    throw new Error("No tienes permiso para consultar usuarios.");
  }
}

export async function getAdminUsers({
  search = "",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: GetAdminUsersInput = {}): Promise<AdminUsersResult> {
  const supabase = await createClient();

  // 1. Validar la sesión del usuario.
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (claimsError || typeof userId !== "string") {
    throw new Error("No tienes una sesión válida.");
  }

  // 2. Crear el cliente privilegiado exclusivamente en el servidor.
  const admin = createAdminClient();

  // 3. Verificar explícitamente el permiso antes de consultar usuarios.
  await assertUsersViewPermission(admin, userId);

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const matchingUsers: AdminUser[] = [];

  let authPage = 1;

  // 4. Consultar los usuarios de Supabase Auth por lotes.
  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({
      page: authPage,
      perPage: AUTH_PAGE_SIZE,
    });

    if (error) {
      throw new Error("No se pudo consultar el directorio de usuarios.");
    }

    const authUsers = data.users;

    if (authUsers.length === 0) {
      break;
    }

    const userIds = authUsers.map((user) => user.id);

    // 5. Consultar perfiles y roles con el cliente administrativo.
    const { data: profilesData, error: profilesError } = await admin
      .from("profiles")
      .select("id, first_name, last_name, phone, is_active")
      .in("id", userIds);

    if (profilesError) {
      throw new Error("No se pudieron consultar los perfiles.");
    }

    const profiles = (profilesData ?? []) as ProfileRecord[];

    const { data: rolesData, error: rolesError } = await admin
      .from("user_roles")
      .select("user_id, roles(name, code)")
      .in("user_id", userIds);

    if (rolesError) {
      throw new Error("No se pudieron consultar los roles.");
    }

    const roles = (rolesData ?? []) as unknown as RoleRecord[];

    const profilesById = new Map(
      profiles.map((profile) => [profile.id, profile]),
    );

    const rolesByUserId = new Map<string, string[]>();

    for (const assignment of roles) {
      if (!assignment.roles) continue;

      const currentRoles = rolesByUserId.get(assignment.user_id) ?? [];
      currentRoles.push(assignment.roles.name);

      rolesByUserId.set(assignment.user_id, currentRoles);
    }

    // 6. Construir los resultados.
    for (const authUser of authUsers) {
      const profile = profilesById.get(authUser.id);

      if (!profile) continue;

      const firstName = profile.first_name ?? "";
      const lastName = profile.last_name ?? "";
      const email = authUser.email ?? "";
      const phone = profile.phone ?? "";

      const user: AdminUser = {
        id: authUser.id,
        email,
        firstName,
        lastName,
        phone: profile.phone,
        isActive: profile.is_active,
        emailConfirmedAt: authUser.email_confirmed_at ?? null,
        createdAt: authUser.created_at,
        roles: rolesByUserId.get(authUser.id) ?? [],
      };

      const searchableText = [
        email,
        firstName,
        lastName,
        phone,
        `${firstName} ${lastName}`,
      ]
        .join(" ")
        .toLocaleLowerCase();

      if (!normalizedSearch || searchableText.includes(normalizedSearch)) {
        matchingUsers.push(user);
      }
    }

    if (authUsers.length < AUTH_PAGE_SIZE) {
      break;
    }

    authPage += 1;
  }

  // 7. Paginar los resultados.
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(Math.max(1, Math.floor(pageSize)), 50);

  const total = matchingUsers.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const currentPage = Math.min(safePage, totalPages);
  const startIndex = (currentPage - 1) * safePageSize;

  return {
    users: matchingUsers.slice(startIndex, startIndex + safePageSize),
    total,
    page: currentPage,
    pageSize: safePageSize,
    totalPages,
  };
}
