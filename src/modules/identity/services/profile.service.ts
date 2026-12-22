import "server-only";

import { requireActiveIdentity } from "./session-guard.service";
import type { UpdateProfileInput } from "../schemas/update-profile.schema";

export async function getCurrentProfile() {
  const { userId, supabase } = await requireActiveIdentity();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, phone, avatar_url")
    .eq("id", userId)
    .single();

  if (profileError || !profile) {
    throw new Error("No se pudo obtener el perfil.");
  }

  return profile;
}

export async function updateCurrentProfile(
  input: UpdateProfileInput,
): Promise<void> {
  const { userId, supabase } = await requireActiveIdentity();

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone || null,
    })
    .eq("id", userId);

  if (error) {
    throw new Error("No se pudo actualizar el perfil.");
  }
}
