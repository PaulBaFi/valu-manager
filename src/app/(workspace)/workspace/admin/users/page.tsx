import { connection } from "next/server";

import { AdminUsersTable } from "@/modules/identity/components/admin-users-table";
import { getAdminUsers } from "@/modules/identity/services/admin-users.service";

export default async function AdminUsersPage() {
  await connection();

  const result = await getAdminUsers({
    search: "",
    page: 1,
    pageSize: 1000,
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

      <AdminUsersTable users={result.users} />
    </div>
  );
}
