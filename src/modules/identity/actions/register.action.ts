"use server";

import { registerSchema } from "../schemas/register.schema";
import { registerUser } from "../services/register.service";
import type { RegisterState } from "../types/register.types";

export async function registerAction(
  _previousState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const result = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    await registerUser(result.data);

    return {
      success: true,
      message: "Registro realizado. Revisa tu correo para confirmar tu cuenta.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Ocurrió un error durante el registro.",
    };
  }
}
