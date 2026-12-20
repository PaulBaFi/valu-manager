import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { ResetPasswordForm } from "@/modules/identity/components/reset-password-form";

export default async function ResetPasswordPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/login?error=recovery");
  }

  return (
    <main className="flex items-center justify-center mx-auto max-w-lg w-full h-screen space-y-6 p-6">
      <ResetPasswordForm />
    </main>
  );
}
