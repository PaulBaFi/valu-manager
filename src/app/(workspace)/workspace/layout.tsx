import { Suspense } from "react";

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { WorkspaceSidebar } from "@/components/navigation/workspace-sidebar";
import { WorkspaceTopbarActions } from "@/components/navigation/workspace-topbar-actions";

import { getAuthenticatedContext } from "@/modules/identity/services/route-protection.service";

import type { WorkspaceRole } from "@/components/navigation/workspace-navigation";

const rolePriority: WorkspaceRole[] = [
  "admin",
  "receptionist",
  "specialist",
  "support",
  "customer",
];

async function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const context = await getAuthenticatedContext();

  const userRole = rolePriority.find((role) => context.roles.includes(role));

  if (!userRole) {
    return null;
  }

  const fullName =
    [context.firstName, context.lastName].filter(Boolean).join(" ") ||
    "Usuario";

  return (
    <SidebarProvider>
      <WorkspaceSidebar
        role={userRole}
        fullName={fullName}
        email={context.email}
      />

      <SidebarInset className="bg-surface-base">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line-base bg-surface-base/95 px-4 backdrop-blur-sm">
          <SidebarTrigger className="size-8 rounded-lg text-ink-body transition-colors hover:bg-surface-accent hover:text-ink-heading" />

          <div className="h-5 w-px bg-line-base" />

          <WorkspaceTopbarActions
            role={userRole}
            fullName={fullName}
            email={context.email}
          />
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function WorkspaceFallback() {
  return (
    <div className="flex min-h-screen w-full bg-surface-base">
      <aside className="hidden w-64 shrink-0 border-r border-line-base bg-surface-card p-4 md:block">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-surface-accent" />

        <div className="mt-6 space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-9 w-full animate-pulse rounded-xl bg-surface-accent/70"
            />
          ))}
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-line-base bg-surface-base/95 px-4">
          <div className="size-8 animate-pulse rounded-lg bg-surface-accent" />
        </header>

        <main className="flex-1 space-y-5 p-4 md:p-6 lg:p-8">
          <div className="h-9 w-64 animate-pulse rounded-lg bg-surface-accent" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-xl border border-line-base bg-surface-card"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl border border-line-base bg-surface-card" />
        </main>
      </div>
    </div>
  );
}

export default function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<WorkspaceFallback />}>
      <WorkspaceShell>{children}</WorkspaceShell>
    </Suspense>
  );
}
