"use server";

import { redirect } from "next/navigation";

import {
  logoutAllSessions,
  logoutOtherSessions,
} from "../services/session.service";

export async function logoutOtherSessionsAction(): Promise<void> {
  await logoutOtherSessions();

  redirect("/profile?success=sessions-closed");
}

export async function logoutAllSessionsAction(): Promise<void> {
  await logoutAllSessions();

  redirect("/login?success=all-sessions-closed");
}
