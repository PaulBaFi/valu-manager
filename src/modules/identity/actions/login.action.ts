"use server";

import { redirect } from "next/navigation";

import { loginSchema } from "../schemas/login.schema";
import { loginUser } from "../services/login.service";
import type { LoginState } from "../types/login.types";

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const result = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: result.error.flatten().fieldErrors,
    };
  }

  let redirectTo: string;

  try {
    redirectTo = await loginUser(result.data);
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "No se pudo iniciar sesión.",
    };
  }

  redirect(redirectTo);
}
