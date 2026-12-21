import type { ReactNode } from "react";

import { requireRoles } from "@/modules/identity/services/route-protection.service";

export default async function ReceptionistLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRoles(["receptionist", "admin"]);

  return children;
}
