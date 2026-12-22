import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function updateUserAccountStatus(
  userId: string,
  isActive: boolean,
): Promise<void> {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const actorId = claimsData?.claims?.sub;

  if (claimsError || typeof actorId !== "string") {
    throw new Error("Tu sesión ha expirado.");
  }

  if (actorId === userId) {
    throw new Error("No puedes cambiar el estado de tu propia cuenta.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile) {
    throw new Error("No se encontró el usuario o no tienes permiso.");
  }

  if (profile.is_active === isActive) {
    throw new Error(
      isActive ? "La cuenta ya está activa." : "La cuenta ya está desactivada.",
    );
  }

  // PostgreSQL valida users.manage mediante RLS
  // y protege al último administrador mediante un trigger.
  const { data: updatedProfile, error: updateProfileError } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (updateProfileError) {
    if (updateProfileError.code === "23514") {
      throw new Error(updateProfileError.message);
    }

    throw new Error("No tienes permiso para modificar esta cuenta.");
  }

  if (!updatedProfile) {
    throw new Error("No tienes permiso para modificar esta cuenta.");
  }

  // Sincronizar el estado de acceso en Supabase Auth.
  const adminClient = createAdminClient();

  const { error: authError } = await adminClient.auth.admin.updateUserById(
    userId,
    {
      ban_duration: isActive ? "none" : "876000h",
    },
  );

  if (authError) {
    // Revertir el perfil si Supabase Auth no pudo actualizarse.
    const { error: rollbackError } = await adminClient
      .from("profiles")
      .update({ is_active: !isActive })
      .eq("id", userId);

    if (rollbackError) {
      throw new Error(
        "Falló la actualización de acceso y no se pudo revertir el estado del perfil. Revisa esta cuenta en Supabase.",
      );
    }

    throw new Error("No se pudo actualizar el acceso de la cuenta.");
  }
}
