import type { ReactNode } from "react";
import { connection } from "next/server";

import { getAuthenticatedContext } from "@/modules/identity/services/route-protection.service";

interface WorkspaceGroupLayoutProps {
  children: ReactNode;
}

export default async function WorkspaceGroupLayout({
  children,
}: WorkspaceGroupLayoutProps) {
  await connection();

  await getAuthenticatedContext();

  return children;
}
