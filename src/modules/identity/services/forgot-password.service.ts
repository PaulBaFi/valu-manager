import { createClient } from "@/lib/supabase/server";

export async function sendPasswordRecoveryEmail(email: string) {
  const supabase = await createClient();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    throw new Error("Falta configurar NEXT_PUBLIC_APP_URL.");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
  });

  if (error) {
    console.error("[AUTH-05] Error de Supabase:", {
      message: error.message,
      status: error.status,
      code: error.code,
    });

    throw new Error("No se pudo enviar el correo de recuperación.");
  }
}
