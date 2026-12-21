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

  // Impedir desactivar al último administrador activo.
  if (!isActive) {
    const { data: adminRole, error: adminRoleError } = await supabase
      .from("roles")
      .select("id")
      .eq("code", "admin")
      .maybeSingle();

    if (adminRoleError) {
      throw new Error("No se pudo verificar el rol administrador.");
    }

    if (adminRole) {
      const { data: adminAssignments, error: assignmentsError } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role_id", adminRole.id);

      if (assignmentsError) {
        throw new Error("No se pudo verificar a los administradores.");
      }

      const adminUserIds = (adminAssignments ?? []).map(
        (assignment) => assignment.user_id,
      );

      if (adminUserIds.includes(userId)) {
        const { count, error: countError } = await supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .in("id", adminUserIds)
          .eq("is_active", true);

        if (countError || count === null) {
          throw new Error(
            "No se pudo verificar el estado de los administradores.",
          );
        }

        if (count <= 1) {
          throw new Error(
            "No puedes desactivar al último administrador activo.",
          );
        }
      }
    }
  }

  // RLS valida que el usuario actual tenga users.manage.
  const { data: updatedProfile, error: updateProfileError } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (updateProfileError || !updatedProfile) {
    throw new Error("No tienes permiso para modificar esta cuenta.");
  }

  // Bloquear o habilitar el acceso en Supabase Auth.
  const adminClient = createAdminClient();

  const { error: authError } = await adminClient.auth.admin.updateUserById(
    userId,
    {
      ban_duration: isActive ? "none" : "876000h",
    },
  );

  if (authError) {
    // Revertir el perfil si Supabase Auth no pudo actualizarse.
    await adminClient
      .from("profiles")
      .update({ is_active: !isActive })
      .eq("id", userId);

    throw new Error("No se pudo actualizar el acceso de la cuenta.");
  }
}
