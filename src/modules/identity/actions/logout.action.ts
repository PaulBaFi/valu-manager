"use server";

import { redirect } from "next/navigation";
import { logoutUser } from "../services/logout.service";

export async function logoutAction() {
  await logoutUser();
  redirect("/login");
}
