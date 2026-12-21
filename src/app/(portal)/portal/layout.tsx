import type { ReactNode } from "react";

import { requireRoles } from "@/modules/identity/services/route-protection.service";

export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRoles(["customer"]);

  return children;
}
