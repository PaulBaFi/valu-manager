import { connection } from "next/server";

import { AdminUsersTable } from "@/modules/identity/components/admin-users-table";
import { getAdminUsers } from "@/modules/identity/services/admin-users.service";
import type {
  AdminUsersEmailFilter,
  AdminUsersStatusFilter,
} from "@/modules/identity/types/admin-users.types";

interface AdminUsersPageProps {
  searchParams: Promise<{
    search?: string | string[];
    role?: string | string[];
    status?: string | string[];
    email?: string | string[];
    page?: string | string[];
  }>;
}

function getSingleValue(value?: string | string[]): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function getPage(value?: string | string[]): number {
  const parsed = Number.parseInt(getSingleValue(value), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  await connection();

  const params = await searchParams;

  const result = await getAdminUsers({
    search: getSingleValue(params.search),
    role: getSingleValue(params.role),
    status: getSingleValue(params.status) as AdminUsersStatusFilter,
    email: getSingleValue(params.email) as AdminUsersEmailFilter,
    page: getPage(params.page),
    pageSize: 10,
  });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="space-y-0.5">
        <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
          Gestión de usuarios
        </h1>
        <p className="text-sm text-ink-body">
          Administra y consulta las cuentas registradas en VALÚ Manager.
        </p>
      </div>

      <AdminUsersTable {...result} />
    </div>
  );
}
