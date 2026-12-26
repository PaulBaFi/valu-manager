import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "./route-protection.service";

import type {
  AdminRoleOption,
  AdminUser,
  AdminUsersEmailFilter,
  AdminUsersResult,
  AdminUsersStatusFilter,
} from "../types/admin-users.types";

interface GetAdminUsersInput {
  search?: string;
  role?: string;
  status?: AdminUsersStatusFilter;
  email?: AdminUsersEmailFilter;
  page?: number;
  pageSize?: number;
}

interface ProfileRecord {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  email: string | null;
  email_confirmed_at: string | null;
  is_active: boolean | null;
  created_at: string | null;
}

interface RoleRow {
  id: string;
  code: string;
  name: string;
}

interface UserRoleRecord {
  user_id: string;
  roles: {
    code: string;
    name: string;
  } | null;
}

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
const MAX_SEARCH_LENGTH = 100;

function normalizeSearch(value: string): string {
  return value
    .trim()
    .slice(0, MAX_SEARCH_LENGTH)
    .replace(/[\\%_]/g, "");
}

function normalizeStatus(value?: string): AdminUsersStatusFilter {
  if (value === "active" || value === "inactive") return value;
  return "all";
}

function normalizeEmail(value?: string): AdminUsersEmailFilter {
  if (value === "verified" || value === "pending") return value;
  return "all";
}

export async function getAdminUsers({
  search = "",
  role = "",
  status = "all",
  email = "all",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: GetAdminUsersInput = {}): Promise<AdminUsersResult> {
  // requirePermission valida identidad, sesión activa, perfil y permiso users.view.
  await requirePermission("users.view");

  // El cliente administrativo se utiliza únicamente después de autorizar la operación.
  const admin = createAdminClient();

  const { data: roleRows, error: roleError } = await admin
    .from("roles")
    .select("id, code, name")
    .order("name", { ascending: true });

  if (roleError) {
    throw new Error("No se pudieron consultar los roles disponibles.");
  }

  const roles = (roleRows ?? []) as RoleRow[];
  const roleOptions: AdminRoleOption[] = roles.map(({ code, name }) => ({
    code,
    name,
  }));

  const normalizedSearch = normalizeSearch(search);
  const safeStatus = normalizeStatus(status);
  const safeEmail = normalizeEmail(email);
  const selectedRole = roles.find((item) => item.code === role);
  const safeRole = selectedRole?.code ?? "";
  const safePage = Math.max(1, Math.floor(page || 1));
  const safePageSize = Math.min(
    Math.max(1, Math.floor(pageSize || DEFAULT_PAGE_SIZE)),
    MAX_PAGE_SIZE,
  );

  const selectFields = safeRole
    ? "id, first_name, last_name, phone, email, email_confirmed_at, is_active, created_at, user_roles!inner(role_id)"
    : "id, first_name, last_name, phone, email, email_confirmed_at, is_active, created_at";

  const executePageQuery = async (pageNumber: number) => {
    let query = admin.from("profiles").select(selectFields, { count: "exact" });

    if (normalizedSearch) {
      query = query.ilike("search_text", `%${normalizedSearch}%`);
    }

    if (safeStatus === "active") {
      query = query.eq("is_active", true);
    } else if (safeStatus === "inactive") {
      query = query.eq("is_active", false);
    }

    if (safeEmail === "verified") {
      query = query.not("email_confirmed_at", "is", null);
    } else if (safeEmail === "pending") {
      query = query.is("email_confirmed_at", null);
    }

    if (selectedRole) {
      query = query.eq("user_roles.role_id", selectedRole.id);
    }

    const from = (pageNumber - 1) * safePageSize;

    return query
      .order("created_at", { ascending: false })
      .range(from, from + safePageSize - 1);
  };

  let currentPage = safePage;
  const {
    data: initialProfileRows,
    count,
    error,
  } = await executePageQuery(currentPage);

  let profileRows = initialProfileRows;

  if (error) {
    throw new Error("No se pudo consultar el directorio de usuarios.");
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));

  // Si la página solicitada dejó de existir, mostramos la última página válida.
  if (currentPage > totalPages) {
    currentPage = totalPages;

    const result = await executePageQuery(currentPage);

    if (result.error) {
      throw new Error("No se pudo consultar el directorio de usuarios.");
    }

    profileRows = result.data;
  }

  const profiles = (profileRows ?? []) as unknown as ProfileRecord[];
  const userIds = profiles.map((profile) => profile.id);

  let userRoles: UserRoleRecord[] = [];

  if (userIds.length > 0) {
    const { data: roleAssignments, error: assignmentsError } = await admin
      .from("user_roles")
      .select("user_id, roles(name, code)")
      .in("user_id", userIds);

    if (assignmentsError) {
      throw new Error("No se pudieron consultar los roles de los usuarios.");
    }

    userRoles = (roleAssignments ?? []) as unknown as UserRoleRecord[];
  }

  const rolesByUserId = new Map<string, { names: string[]; codes: string[] }>();

  for (const assignment of userRoles) {
    if (!assignment.roles) continue;

    const current = rolesByUserId.get(assignment.user_id) ?? {
      names: [],
      codes: [],
    };

    current.names.push(assignment.roles.name);
    current.codes.push(assignment.roles.code);
    rolesByUserId.set(assignment.user_id, current);
  }

  const users: AdminUser[] = profiles.map((profile) => {
    const assignedRoles = rolesByUserId.get(profile.id);

    return {
      id: profile.id,
      email: profile.email ?? "",
      firstName: profile.first_name ?? "",
      lastName: profile.last_name ?? "",
      phone: profile.phone,
      isActive: Boolean(profile.is_active),
      emailConfirmedAt: profile.email_confirmed_at,
      createdAt: profile.created_at ?? "",
      roles: assignedRoles?.names ?? [],
      roleCodes: assignedRoles?.codes ?? [],
    };
  });

  return {
    users,
    total,
    page: currentPage,
    pageSize: safePageSize,
    totalPages,
    roleOptions,
    filters: {
      search: normalizedSearch,
      role: safeRole,
      status: safeStatus,
      email: safeEmail,
    },
  };
}
