import { createClient } from "@/lib/supabase/server";
import type { ResetPasswordInput } from "../schemas/reset-password.schema";

export async function resetPassword(input: ResetPasswordInput) {
  const supabase = await createClient();

  const { data, error: claimsError } = await supabase.auth.getClaims();

  if (claimsError || !data?.claims) {
    throw new Error("La sesión de recuperación no es válida o ha expirado.");
  }

  const { error } = await supabase.auth.updateUser({
    password: input.password,
  });

  if (error) {
    throw new Error(
      "No se pudo actualizar la contraseña. Inténtalo nuevamente.",
    );
  }
}
