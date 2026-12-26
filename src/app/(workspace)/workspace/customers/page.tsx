import { Suspense } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

import { CustomersTable } from "@/modules/customers/components/customers-table";
import { CustomersRecurrentSummary } from "@/modules/customers/components/customers-recurrent-summary";
import { getCustomers } from "@/modules/customers/services/customers.service";

import type { CustomerStatusFilter } from "@/modules/customers/types/customer.types";
import { cn } from "@/lib/utils";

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

function CustomersPageFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-surface-accent" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-24 animate-pulse rounded-xl border border-line-base bg-surface-card" />
        <div className="h-24 animate-pulse rounded-xl border border-line-base bg-surface-card" />
      </div>

      <div className="h-24 animate-pulse rounded-xl border border-line-base bg-surface-card" />
      <div className="h-72 animate-pulse rounded-xl border border-line-base bg-surface-card" />
    </div>
  );
}

async function CustomersPageContent({ searchParams }: CustomersPageProps) {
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
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
            Gestión de clientes
          </h1>

          <p className="text-sm text-ink-body">
            Consulta y administra la información de los clientes de VALÚ.
          </p>
        </div>

        <Link
          href="/workspace/customers/new"
          className={cn(buttonVariants({ size: "sm" }), "w-fit shrink-0")}
        >
          <Plus className="mr-2 size-4" />
          Nuevo cliente
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <Users className="size-5" />
            </div>

            <div>
              <p className="text-xs font-medium text-ink-label">
                Clientes registrados
              </p>

              <p className="mt-1 text-2xl font-bold tabular-nums text-ink-heading">
                {result.total}
              </p>
            </div>
          </CardContent>
        </Card>

        <CustomersRecurrentSummary />
      </div>

      <CustomersTable result={result} search={search} status={status} />
    </div>
  );
}

export default function CustomersPage(props: CustomersPageProps) {
  return (
    <Suspense fallback={<CustomersPageFallback />}>
      <CustomersPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}
