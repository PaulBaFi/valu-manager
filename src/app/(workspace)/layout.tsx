import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";

import { getAuthenticatedContext } from "@/modules/identity/services/route-protection.service";

interface WorkspaceGroupLayoutProps {
  children: ReactNode;
}

async function WorkspaceAccessGate({ children }: WorkspaceGroupLayoutProps) {
  await connection();
  await getAuthenticatedContext();

  return children;
}

function WorkspaceAccessFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-base">
      <div className="size-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
    </div>
  );
}

export default function WorkspaceGroupLayout({
  children,
}: WorkspaceGroupLayoutProps) {
  return (
    <Suspense fallback={<WorkspaceAccessFallback />}>
      <WorkspaceAccessGate>{children}</WorkspaceAccessGate>
    </Suspense>
  );
}
