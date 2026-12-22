import { connection } from "next/server";

import { CustomersTable } from "@/modules/customers/components/customers-table";
import { getCustomers } from "@/modules/customers/services/customers.service";

import type { CustomerStatusFilter } from "@/modules/customers/types/customer.types";

interface CustomersPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
  }>;
}

function getStatusFilter(value?: string): CustomerStatusFilter {
  if (value === "active" || value === "inactive") {
    return value;
  }

  return "all";
}

export default async function CustomersPage({
  searchParams,
}: CustomersPageProps) {
  await connection();

  const params = await searchParams;

  const search = params.q?.trim() ?? "";
  const status = getStatusFilter(params.status);
  const page = Math.max(1, Number(params.page) || 1);

  const result = await getCustomers({
    search,
    status,
    page,
    pageSize: 10,
  });

  return (
    <div className="space-y-6">
      <div className="space-y-0.5">
        <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
          Gestión de clientes
        </h1>

        <p className="text-sm text-ink-body">
          Consulta y administra la información de los clientes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line-base bg-surface-card p-4">
          <p className="text-xs font-medium text-ink-label">
            Clientes registrados
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-ink-heading">
            {result.total}
          </p>
        </div>
      </div>

      <CustomersTable result={result} search={search} status={status} />
    </div>
  );
}
