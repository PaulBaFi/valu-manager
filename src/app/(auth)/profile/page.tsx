import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentProfile } from "@/modules/identity/services/profile.service";
import { UpdateProfileForm } from "@/modules/identity/components/update-profile-form";
import { SessionManagementCard } from "@/modules/identity/components/session-management-card";

async function ProfileContent() {
  let profile;

  try {
    profile = await getCurrentProfile();
  } catch {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-start space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Mi perfil</h1>
        <p className="text-ink-body">
          Administra tu información personal y la seguridad de tu cuenta.
        </p>
      </div>

      <UpdateProfileForm profile={profile} />

      <SessionManagementCard />
    </main>
  );
}

function ProfileFallback() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col space-y-6 p-6">
      <div className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded bg-muted" />
      </div>

      <div className="h-80 w-full animate-pulse rounded-xl border bg-muted/40" />
      <div className="h-64 w-full animate-pulse rounded-xl border bg-muted/40" />
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent />
    </Suspense>
  );
}
