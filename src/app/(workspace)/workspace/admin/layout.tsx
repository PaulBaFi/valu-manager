import type { ReactNode } from "react";

import { requireRoles } from "@/modules/identity/services/route-protection.service";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRoles(["admin"]);

  return children;
}
