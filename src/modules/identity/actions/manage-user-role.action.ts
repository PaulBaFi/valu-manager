"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { manageUserRoleSchema } from "../schemas/manage-user-role.schema";
import type { ManageUserRoleState } from "../types/user-roles.types";

export async function manageUserRoleAction(
  _previousState: ManageUserRoleState,
  formData: FormData,
): Promise<ManageUserRoleState> {
  const parsed = manageUserRoleSchema.safeParse({
    userId: formData.get("userId"),
    roleId: formData.get("roleId"),
    operation: formData.get("operation"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Los datos enviados no son válidos.",
    };
  }

  const { userId, roleId, operation } = parsed.data;
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const actorId = claimsData?.claims?.sub;

  if (claimsError || typeof actorId !== "string") {
    return {
      success: false,
      message: "Tu sesión ha expirado. Inicia sesión nuevamente.",
    };
  }

  if (operation === "assign") {
    const { error } = await supabase.from("user_roles").insert({
      user_id: userId,
      role_id: roleId,
      assigned_by: actorId,
    });

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          message: "Este usuario ya tiene asignado ese rol.",
        };
      }

      return {
        success: false,
        message: "No se pudo asignar el rol. Verifica tus permisos.",
      };
    }
  }

  if (operation === "revoke") {
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role_id", roleId);

    if (error) {
      if (error.code === "23514") {
        return {
          success: false,
          message: error.message,
        };
      }

      return {
        success: false,
        message: "No se pudo retirar el rol. Verifica tus permisos.",
      };
    }
  }

  revalidatePath("/workspace/admin/users");
  revalidatePath(`/workspace/admin/users/${userId}/roles`);

  return {
    success: true,
    message:
      operation === "assign"
        ? "Rol asignado correctamente."
        : "Rol retirado correctamente.",
  };
}
