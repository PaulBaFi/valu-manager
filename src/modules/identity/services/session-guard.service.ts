import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export interface AuthenticatedIdentity {
  userId: string;
  sessionId: string;
  supabase: Awaited<ReturnType<typeof createClient>>;
}

export async function requireActiveIdentity(): Promise<AuthenticatedIdentity> {
  const supabase = await createClient();

  // 1. Verificar la firma y obtener los claims del JWT.
  const { data, error } = await supabase.auth.getClaims();

  const userId = data?.claims?.sub;
  const sessionId = data?.claims?.session_id;

  if (error || typeof userId !== "string" || typeof sessionId !== "string") {
    await supabase.auth.signOut({ scope: "local" });
    throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
  }

  // 2. Verificar que la sesión continúe registrada en Supabase Auth.
  const admin = createAdminClient();

  const { data: sessionIsActive, error: sessionError } = await admin.rpc(
    "is_auth_session_active",
    {
      p_session_id: sessionId,
    },
  );

  if (sessionError) {
    throw new Error("No se pudo verificar el estado de tu sesión.");
  }

  if (sessionIsActive !== true) {
    await supabase.auth.signOut({ scope: "local" });
    throw new Error("Tu sesión ya no está activa. Inicia sesión nuevamente.");
  }

  // 3. Comprobar que el perfil siga habilitado.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (profileError || !profile) {
    throw new Error("No se pudo verificar tu perfil.");
  }

  if (!profile.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    throw new Error("Tu cuenta está desactivada.");
  }

  return {
    userId,
    sessionId,
    supabase,
  };
}
