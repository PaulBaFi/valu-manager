import type { ReactNode } from "react";

import { requireRoles } from "@/modules/identity/services/route-protection.service";

export default async function SupportLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRoles(["support", "admin"]);

  return children;
}
