import "server-only";

import { createClient } from "@/lib/supabase/server";

async function getAuthenticatedClient() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;
  const sessionId = data?.claims?.session_id;

  if (error || typeof userId !== "string" || typeof sessionId !== "string") {
    throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
  }

  return supabase;
}

export async function logoutOtherSessions(): Promise<void> {
  const supabase = await getAuthenticatedClient();

  const { error } = await supabase.auth.signOut({
    scope: "others",
  });

  if (error) {
    throw new Error("No se pudieron cerrar las demás sesiones.");
  }
}

export async function logoutAllSessions(): Promise<void> {
  const supabase = await getAuthenticatedClient();

  const { error } = await supabase.auth.signOut({
    scope: "global",
  });

  if (error) {
    throw new Error("No se pudieron cerrar todas las sesiones.");
  }
}
