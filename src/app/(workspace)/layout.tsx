import type { ReactNode } from "react";

import { getAuthenticatedContext } from "@/modules/identity/services/route-protection.service";

interface WorkspaceGroupLayoutProps {
  children: ReactNode;
}

export default async function WorkspaceGroupLayout({
  children,
}: WorkspaceGroupLayoutProps) {
  await getAuthenticatedContext();

  return children;
}
