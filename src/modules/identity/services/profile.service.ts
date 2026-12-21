import { createClient } from "@/lib/supabase/server";
import type { UpdateProfileInput } from "../schemas/update-profile.schema";

export async function getCurrentProfile() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    throw new Error("No se pudo verificar la sesión.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, phone, avatar_url")
    .eq("id", data.claims.sub)
    .single();

  if (profileError || !profile) {
    throw new Error("No se pudo obtener el perfil.");
  }

  return profile;
}

export async function updateCurrentProfile(input: UpdateProfileInput) {
  const supabase = await createClient();

  const { data, error: claimsError } = await supabase.auth.getClaims();

  if (claimsError || !data?.claims?.sub) {
    throw new Error("Tu sesión no es válida o ha expirado.");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone || null,
    })
    .eq("id", data.claims.sub);

  if (error) {
    throw new Error("No se pudo actualizar el perfil.");
  }
}
