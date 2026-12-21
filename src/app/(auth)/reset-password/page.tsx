import { Suspense } from "react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "@/modules/identity/components/reset-password-form";

async function ResetPasswordContent() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login?error=recovery");
  }

  return (
    <main className="mx-auto flex h-screen w-full max-w-lg items-center justify-center space-y-6 p-6">
      <ResetPasswordForm />
    </main>
  );
}

function ResetPasswordFallback() {
  return (
    <main className="mx-auto flex h-screen w-full max-w-lg items-center justify-center p-6">
      <div className="h-80 w-full animate-pulse rounded-xl border bg-muted/40" />
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
