import { connection } from "next/server";
import Link from "next/link";
import { ArrowLeft, Repeat2, Users } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { RecurrentCustomersTable } from "@/modules/customers/components/recurrent-customers-table";
import { getRecurrentCustomers } from "@/modules/customers/services/customer-recurrence.service";

interface RecurrentCustomersPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

export default async function RecurrentCustomersPage({
  searchParams,
}: RecurrentCustomersPageProps) {
  await connection();

  const params = await searchParams;

  const search = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);

  const result = await getRecurrentCustomers({
    search,
    page,
    pageSize: 10,
  });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div>
        <Link
          href="/workspace/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-body transition-colors hover:text-primary-600"
        >
          <ArrowLeft className="size-4" />
          Volver a clientes
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <Repeat2 className="size-5" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
              Clientes recurrentes
            </h1>

            <p className="text-sm text-ink-body">
              Clientes que cuentan con dos o más citas finalizadas.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <Users className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">
                Clientes recurrentes encontrados
              </p>

              <p className="text-2xl font-bold tabular-nums text-ink-heading">
                {result.total}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-success-50 text-success-600">
              <Repeat2 className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">
                Citas finalizadas requeridas
              </p>

              <p className="text-2xl font-bold tabular-nums text-ink-heading">
                2 o más
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <RecurrentCustomersTable result={result} search={search} />
    </div>
  );
}
