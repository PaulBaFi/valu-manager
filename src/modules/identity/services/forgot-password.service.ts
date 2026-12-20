import { createClient } from "@/lib/supabase/server";
import type { ForgotPasswordInput } from "../schemas/forgot-password.schema";

export async function sendPasswordResetEmail(input: ForgotPasswordInput) {
  const supabase = await createClient();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    throw new Error("Falta configurar NEXT_PUBLIC_APP_URL.");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
    redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
  });

  if (error) {
    throw new Error("No se pudo procesar la solicitud. Inténtalo nuevamente.");
  }
}
