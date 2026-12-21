import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { UserRolesManager } from "@/modules/identity/components/user-roles-manager";
import { getUserRoleManagement } from "@/modules/identity/services/user-roles.service";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UserRolesPageProps {
  params: Promise<{
    userId: string;
  }>;
}

export const metadata = {
  title: "Roles del usuario | VALÚ Manager",
};

export default async function UserRolesPage({ params }: UserRolesPageProps) {
  const { userId } = await params;
  const management = await getUserRoleManagement(userId);

  if (!management) {
    notFound();
  }

  const fullName =
    [management.user.firstName, management.user.lastName]
      .filter(Boolean)
      .join(" ") || "Usuario sin nombre";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
            Gestión de roles
          </h1>
          <p className="text-sm text-ink-body">
            Controla los roles que determinan los permisos de <strong>{fullName}</strong>.
          </p>
        </div>

        <Link
          href="/workspace/admin/users"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-fit shrink-0",
          )}
        >
          <ArrowLeft className="size-4" />
          Volver a usuarios
        </Link>
      </div>

      <UserRolesManager
        userId={management.user.id}
        roles={management.roles}
        assignedRoleIds={management.assignedRoleIds}
      />
    </div>
  );
}
