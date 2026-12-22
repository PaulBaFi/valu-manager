import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function logoutUser(): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error("No se pudo cerrar la sesión actual.");
  }
}
