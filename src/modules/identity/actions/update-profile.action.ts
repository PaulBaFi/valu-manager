"use server";

import { revalidatePath } from "next/cache";

import { updateProfileSchema } from "../schemas/update-profile.schema";
import { updateCurrentProfile } from "../services/profile.service";
import type { UpdateProfileState } from "../types/update-profile.types";

export async function updateProfileAction(
  _previousState: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const result = updateProfileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    await updateCurrentProfile(result.data);
    revalidatePath("/profile");

    return {
      success: true,
      message: "Tu perfil fue actualizado correctamente.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No se pudo actualizar tu perfil.",
    };
  }
}
