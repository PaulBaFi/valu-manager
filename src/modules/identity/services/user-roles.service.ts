import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type {
  AvailableRole,
  UserRoleManagement,
} from "../types/user-roles.types";

export async function assertUsersManagePermission(): Promise<string> {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const actorId = claimsData?.claims?.sub;

  if (claimsError || typeof actorId !== "string") {
    throw new Error("Tu sesión ha expirado.");
  }

  const admin = createAdminClient();

  const { data: assignments, error: assignmentsError } = await admin
    .from("user_roles")
    .select("role_id")
    .eq("user_id", actorId);

  if (assignmentsError) {
    throw new Error("No se pudieron verificar tus permisos.");
  }

  const roleIds = (assignments ?? []).map((item) => item.role_id);

  if (roleIds.length === 0) {
    throw new Error("No tienes permiso para administrar roles.");
  }

  const { data: roles, error: rolesError } = await admin
    .from("roles")
    .select("id, code")
    .in("id", roleIds);

  if (rolesError) {
    throw new Error("No se pudieron verificar tus permisos.");
  }

  if ((roles ?? []).some((role) => role.code === "admin")) {
    return actorId;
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
    throw new Error("No tienes permiso para administrar roles.");
  }

  const { data: permission, error: permissionError } = await admin
    .from("permissions")
    .select("id")
    .eq("code", "users.manage")
    .in("id", permissionIds)
    .maybeSingle();

  if (permissionError || !permission) {
    throw new Error("No tienes permiso para administrar roles.");
  }

  return actorId;
}

export async function getUserRoleManagement(
  userId: string,
): Promise<UserRoleManagement | null> {
  await assertUsersManagePermission();

  const admin = createAdminClient();

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id, first_name, last_name")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    throw new Error("No se pudo consultar el usuario.");
  }

  if (!profile) {
    return null;
  }

  const { data: rolesData, error: rolesError } = await admin
    .from("roles")
    .select("id, code, name, description, is_system")
    .order("name");

  if (rolesError) {
    throw new Error("No se pudieron consultar los roles.");
  }

  const { data: userRoles, error: userRolesError } = await admin
    .from("user_roles")
    .select("role_id")
    .eq("user_id", userId);

  if (userRolesError) {
    throw new Error("No se pudieron consultar los roles asignados.");
  }

  const roles: AvailableRole[] = (rolesData ?? []).map((role) => ({
    id: role.id,
    code: role.code,
    name: role.name,
    description: role.description,
    isSystem: role.is_system,
  }));

  return {
    user: {
      id: profile.id,
      firstName: profile.first_name,
      lastName: profile.last_name,
    },
    roles,
    assignedRoleIds: (userRoles ?? []).map((item) => item.role_id),
  };
}
