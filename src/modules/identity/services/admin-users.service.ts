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

export async function getAdminUsers({
  search = "",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: GetAdminUsersInput = {}): Promise<AdminUsersResult> {
  const supabase = await createClient();

  // 1. Comprobar la sesión.
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (claimsError || typeof userId !== "string") {
    throw new Error("No tienes una sesión válida.");
  }

  // 2. Comprobar users.view mediante RLS.
  // La política permite consultar perfiles ajenos únicamente
  // cuando el usuario tiene el permiso correspondiente.
  const { count, error: permissionError } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (permissionError || count === null || count <= 1) {
    throw new Error("No tienes permiso para consultar usuarios.");
  }

  // 3. Crear el cliente administrativo solo después
  // de comprobar la autorización del usuario.
  const admin = createAdminClient();

  const normalizedSearch = search.trim().toLocaleLowerCase();

  const matchingUsers: AdminUser[] = [];
  let authPage = 1;

  // 4. Recorrer los usuarios de Auth por lotes.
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

    // 5. Consultar perfiles usando el cliente SSR con RLS.
    const { data: profilesData, error: profilesError } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, phone, is_active")
      .in("id", userIds);

    if (profilesError) {
      throw new Error("No se pudieron consultar los perfiles.");
    }

    const profiles = (profilesData ?? []) as ProfileRecord[];

    const { data: rolesData, error: rolesError } = await supabase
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

  // 6. Paginar los resultados filtrados.
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(Math.max(1, pageSize), 50);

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
