import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  getDefaultRouteForRoles,
  type AppRole,
} from "./route-protection.service";
import type { LoginInput } from "../schemas/login.schema";

function isAppRole(role: string): role is AppRole {
  return [
    "customer",
    "support",
    "admin",
    "receptionist",
    "specialist",
  ].includes(role);
}

async function closeCurrentSession(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  await supabase.auth.signOut({ scope: "local" });
}

export async function loginUser(input: LoginInput): Promise<string> {
  const supabase = await createClient();

  const { error: loginError } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (loginError) {
    throw new Error("Correo electrónico o contraseña incorrectos.");
  }

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (claimsError || typeof userId !== "string") {
    await closeCurrentSession(supabase);
    throw new Error("No se pudo verificar tu sesión.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile) {
    await closeCurrentSession(supabase);
    throw new Error("No se pudo verificar tu perfil.");
  }

  if (!profile.is_active) {
    await closeCurrentSession(supabase);
    throw new Error("Tu cuenta está desactivada. Contacta al administrador.");
  }

  const admin = createAdminClient();

  const { data: assignments, error: assignmentsError } = await admin
    .from("user_roles")
    .select("role_id")
    .eq("user_id", userId);

  if (assignmentsError) {
    await closeCurrentSession(supabase);
    throw new Error("No se pudieron verificar tus permisos.");
  }

  const roleIds = (assignments ?? []).map((assignment) => assignment.role_id);

  if (roleIds.length === 0) {
    await closeCurrentSession(supabase);
    throw new Error("Tu cuenta no tiene un rol asignado.");
  }

  const { data: roleRecords, error: rolesError } = await admin
    .from("roles")
    .select("code")
    .in("id", roleIds);

  if (rolesError) {
    await closeCurrentSession(supabase);
    throw new Error("No se pudieron verificar tus permisos.");
  }

  const roles = (roleRecords ?? []).map((role) => role.code).filter(isAppRole);

  if (roles.length === 0) {
    await closeCurrentSession(supabase);
    throw new Error("Tu cuenta no tiene un rol válido.");
  }

  return getDefaultRouteForRoles(roles);
}
