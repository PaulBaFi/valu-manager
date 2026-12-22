import "server-only";

import { redirect } from "next/navigation";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AppRole =
  | "customer"
  | "support"
  | "admin"
  | "receptionist"
  | "specialist";

export interface AuthenticatedContext {
  userId: string;
  firstName: string;
  lastName: string;
  roles: AppRole[];
}

function isAppRole(role: string): role is AppRole {
  return [
    "customer",
    "support",
    "admin",
    "receptionist",
    "specialist",
  ].includes(role);
}

export async function getAuthenticatedContext(): Promise<AuthenticatedContext> {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;
  const sessionId = claimsData?.claims?.session_id;

  if (
    claimsError ||
    typeof userId !== "string" ||
    typeof sessionId !== "string"
  ) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/login");
  }

  const admin = createAdminClient();

  // Verificar que la sesión todavía exista en Supabase Auth.
  const { data: sessionIsActive, error: sessionError } = await admin.rpc(
    "is_auth_session_active",
    {
      p_session_id: sessionId,
    },
  );

  if (sessionError) {
    throw new Error("No se pudo verificar la sesión actual.");
  }

  if (sessionIsActive !== true) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/login?error=session");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile) {
    redirect("/login?error=profile");
  }

  if (!profile.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/login?error=inactive");
  }

  const { data: assignments, error: assignmentsError } = await admin
    .from("user_roles")
    .select("role_id")
    .eq("user_id", userId);

  if (assignmentsError) {
    throw new Error("No se pudieron verificar los roles del usuario.");
  }

  const roleIds = (assignments ?? []).map((assignment) => assignment.role_id);

  if (roleIds.length === 0) {
    redirect("/unauthorized");
  }

  const { data: roleRecords, error: rolesError } = await admin
    .from("roles")
    .select("code")
    .in("id", roleIds);

  if (rolesError) {
    throw new Error("No se pudieron verificar los roles del usuario.");
  }

  const roles = (roleRecords ?? []).map((role) => role.code).filter(isAppRole);

  if (roles.length === 0) {
    redirect("/unauthorized");
  }

  return {
    userId,
    firstName: profile.first_name ?? "",
    lastName: profile.last_name ?? "",
    roles,
  };
}

export async function requireRoles(
  allowedRoles: AppRole[],
): Promise<AuthenticatedContext> {
  const context = await getAuthenticatedContext();

  const hasAccess = context.roles.some((role) => allowedRoles.includes(role));

  if (!hasAccess) {
    redirect("/unauthorized");
  }

  return context;
}

export async function requirePermission(
  permissionCode: string,
): Promise<AuthenticatedContext> {
  const context = await getAuthenticatedContext();

  if (context.roles.includes("admin")) {
    return context;
  }

  const admin = createAdminClient();

  const { data: assignments, error: assignmentsError } = await admin
    .from("user_roles")
    .select("role_id")
    .eq("user_id", context.userId);

  if (assignmentsError || !assignments?.length) {
    redirect("/unauthorized");
  }

  const roleIds = assignments.map((assignment) => assignment.role_id);

  const { data: rolePermissions, error: permissionsError } = await admin
    .from("role_permissions")
    .select("permission_id")
    .in("role_id", roleIds);

  if (permissionsError || !rolePermissions?.length) {
    redirect("/unauthorized");
  }

  const permissionIds = rolePermissions.map(
    (permission) => permission.permission_id,
  );

  const { data: permission, error: permissionError } = await admin
    .from("permissions")
    .select("id")
    .eq("code", permissionCode)
    .in("id", permissionIds)
    .maybeSingle();

  if (permissionError || !permission) {
    redirect("/unauthorized");
  }

  return context;
}

export function getDefaultRouteForRoles(roles: AppRole[]): string {
  if (roles.includes("admin")) return "/workspace/admin";
  if (roles.includes("receptionist")) return "/workspace/receptionist";
  if (roles.includes("specialist")) return "/workspace/specialist";
  if (roles.includes("support")) return "/workspace/support";
  if (roles.includes("customer")) return "/portal";

  return "/unauthorized";
}
