import "server-only";

import { requireActiveIdentity } from "./session-guard.service";

export async function logoutOtherSessions(): Promise<void> {
  const { supabase } = await requireActiveIdentity();

  const { error } = await supabase.auth.signOut({
    scope: "others",
  });

  if (error) {
    throw new Error("No se pudieron cerrar las demás sesiones.");
  }
}

export async function logoutAllSessions(): Promise<void> {
  const { supabase } = await requireActiveIdentity();

  const { error } = await supabase.auth.signOut({
    scope: "global",
  });

  if (error) {
    throw new Error("No se pudieron cerrar todas las sesiones.");
  }
}
