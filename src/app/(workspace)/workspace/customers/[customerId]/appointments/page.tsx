import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Mail, Phone, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { CustomerAppointments } from "@/modules/customers/components/customer-appointments";
import { getCustomerAppointments } from "@/modules/customers/services/customer-appointments.service";

interface CustomerAppointmentsPageProps {
  params: Promise<{
    customerId: string;
  }>;
}

export default async function CustomerAppointmentsPage({
  params,
}: CustomerAppointmentsPageProps) {
  const { customerId } = await params;

  const result = await getCustomerAppointments(customerId);

  if (!result) {
    notFound();
  }

  const { customer, appointments } = result;
  const fullName = `${customer.first_name} ${customer.last_name}`;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <Link
          href={`/workspace/customers/${customerId}`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-body transition-colors hover:text-primary-600"
        >
          <ArrowLeft className="size-4" />
          Volver a la ficha del cliente
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
              Citas del cliente
            </h1>

            <p className="text-sm text-ink-body">
              Consulta las citas programadas y anteriores de este cliente.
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

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserRound className="size-5 text-primary-600" />
            Información del cliente
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-ink-label">Nombre completo</p>
              <p className="mt-1 font-semibold text-ink-heading">{fullName}</p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-xs text-ink-label">
                <Phone className="size-3.5" />
                Teléfono
              </p>
              <p className="mt-1 font-medium text-ink-heading">
                {customer.phone || "No registrado"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-xs text-ink-label">
                <Mail className="size-3.5" />
                Correo electrónico
              </p>
              <p className="mt-1 break-all font-medium text-ink-heading">
                {customer.email || "No registrado"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-2">
        <CardContent className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <CalendarDays className="size-5" />
          </div>

          <div>
            <p className="text-xs text-ink-label">Citas mostradas</p>
            <p className="text-2xl font-bold tabular-nums text-ink-heading">
              {result.total}
            </p>
          </div>
        </CardContent>
      </Card>

      <CustomerAppointments appointments={appointments} />
    </div>
  );
}
