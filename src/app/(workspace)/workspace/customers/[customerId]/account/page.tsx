import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Link2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { CustomerAccountLink } from "@/modules/customers/components/customer-account-link";
import { getCustomerAccountLinkData } from "@/modules/customers/services/customer-account.service";

interface CustomerAccountPageProps {
  params: Promise<{
    customerId: string;
  }>;
}

export default async function CustomerAccountPage({
  params,
}: CustomerAccountPageProps) {
  const { customerId } = await params;

  const result = await getCustomerAccountLinkData(customerId);

  if (!result) {
    notFound();
  }

  const { customer, linkedAccount, availableAccounts } = result;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <Link
          href={`/workspace/customers/${customer.id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-body transition-colors hover:text-primary-600"
        >
          <ArrowLeft className="size-4" />
          Volver al cliente
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
              Cuenta del portal
            </h1>

            <p className="text-sm text-ink-body">
              Administra la asociación entre el cliente y su cuenta de usuario.
            </p>
          </div>

          <Badge
            variant="outline"
            className={
              customer.is_active
                ? "w-fit border-success-400 bg-success-50 text-success-600"
                : "w-fit border-danger-400 bg-danger-50 text-danger-600"
            }
          >
            {customer.is_active ? "Cliente activo" : "Cliente inactivo"}
          </Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Link2 className="size-5 text-primary-600" />
            Información del cliente
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-ink-label">Nombre completo</p>
              <p className="mt-1 font-semibold text-ink-heading">
                {customer.first_name} {customer.last_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-ink-label">Correo registrado</p>
              <p className="mt-1 break-all font-medium text-ink-heading">
                {customer.email || "No registrado"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <CustomerAccountLink data={result} />
    </div>
  );
}
