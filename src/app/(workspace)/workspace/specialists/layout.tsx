import type { ReactNode } from "react";

import { requireRoles } from "@/modules/identity/services/route-protection.service";

export default async function SpecialistLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRoles(["specialist", "admin"]);

  return children;
}
