import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { createClient } from "@/lib/supabase/server";
import { WorkspaceSidebar } from "@/components/navigation/workspace-sidebar";
import { WorkspaceTopbarActions } from "@/components/navigation/workspace-topbar-actions";
import type { WorkspaceRole } from "@/components/navigation/workspace-navigation";

interface Profile {
  first_name: string | null;
  last_name: string | null;
}

const validRoles: WorkspaceRole[] = [
  "admin",
  "receptionist",
  "specialist",
  "support",
  "customer",
];

const rolePriority: WorkspaceRole[] = [
  "admin",
  "receptionist",
  "specialist",
  "support",
  "customer",
];

async function WorkspaceShell({ children }: { children: React.ReactNode }) {
  await connection();

  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    redirect("/login");
  }

  const [
    { data: profile, error: profileError },
    { data: userRoles, error: rolesError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("first_name, last_name")
      .eq("id", userId)
      .single<Profile>(),

    supabase.from("user_roles").select("role_id").eq("user_id", userId),
  ]);

  if (profileError || rolesError || !userRoles?.length) {
    redirect("/login?error=profile");
  }

  const roleIds = userRoles.map((item) => item.role_id);

  const { data: roles, error: roleDetailsError } = await supabase
    .from("roles")
    .select("code, name")
    .in("id", roleIds);

  if (roleDetailsError || !roles?.length) {
    redirect("/login?error=role");
  }

  const userRole = rolePriority.find((role) =>
    roles.some((item) => item.code === role),
  );

  if (!userRole || !validRoles.includes(userRole)) {
    redirect("/login?error=role");
  }

  const fullName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    "Usuario";

  const { data: userData } = await supabase.auth.getUser();
  const email = userData.user?.email ?? "";

  return (
    <SidebarProvider>
      <WorkspaceSidebar role={userRole} fullName={fullName} email={email} />

      <SidebarInset className="bg-surface-base">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line-base bg-surface-base/95 px-4 backdrop-blur-sm">
          <SidebarTrigger className="size-8 rounded-lg text-ink-body transition-colors hover:bg-surface-accent hover:text-ink-heading" />

          <div className="h-5 w-px bg-line-base" />

          <WorkspaceTopbarActions
            role={userRole}
            fullName={fullName}
            email={email}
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
          <div className="h-9 w-full animate-pulse rounded-xl bg-surface-accent/70" />
          <div className="h-9 w-full animate-pulse rounded-xl bg-surface-accent/70" />
          <div className="h-9 w-full animate-pulse rounded-xl bg-surface-accent/70" />
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-line-base bg-surface-base/95 px-4">
          <div className="size-8 animate-pulse rounded-lg bg-surface-accent" />
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="h-64 w-full animate-pulse rounded-2xl border border-line-base bg-surface-card" />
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
