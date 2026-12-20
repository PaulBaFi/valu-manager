import { createClient } from "@/lib/supabase/server";
import type { LoginInput } from "../schemas/login.schema";

export async function loginUser(input: LoginInput) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    throw new Error("Correo electrónico o contraseña incorrectos.");
  }
}
