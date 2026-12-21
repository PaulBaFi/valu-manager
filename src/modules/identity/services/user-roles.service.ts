import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  AvailableRole,
  UserRoleManagement,
} from "../types/user-roles.types";

export async function getUserRoleManagement(
  userId: string,
): Promise<UserRoleManagement | null> {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    throw new Error("No tienes una sesión válida.");
  }

  const { data: profile, error: profileError } = await supabase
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

  const { data: rolesData, error: rolesError } = await supabase
    .from("roles")
    .select("id, code, name, description, is_system")
    .order("name");

  if (rolesError) {
    throw new Error("No se pudieron consultar los roles.");
  }

  const { data: userRoles, error: userRolesError } = await supabase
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
