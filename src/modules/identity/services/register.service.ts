import { createClient } from "@/lib/supabase/server";
import type { RegisterInput } from "../schemas/register.schema";

export async function registerUser(input: RegisterInput) {
  const supabase = await createClient();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!appUrl) {
    throw new Error("Falta configurar NEXT_PUBLIC_APP_URL.");
  }

  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback?next=/login`,
      data: {
        first_name: input.firstName,
        last_name: input.lastName,
        phone: input.phone || null,
      },
    },
  });

  if (error) {
    throw new Error(
      "No se pudo completar el registro. Verifica tus datos e inténtalo nuevamente.",
    );
  }
}
