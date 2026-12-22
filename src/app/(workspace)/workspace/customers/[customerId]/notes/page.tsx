import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { CustomerNotes } from "@/modules/customers/components/customer-notes";
import { getCustomerNotes } from "@/modules/customers/services/customer-notes.service";
import { createAdminClient } from "@/lib/supabase/admin";
import { Alert } from "@/components/ui/alert";

interface CustomerNotesPageProps {
  params: Promise<{
    customerId: string;
  }>;
}

export default async function CustomerNotesPage({
  params,
}: CustomerNotesPageProps) {
  const { customerId } = await params;

  const admin = createAdminClient();

  const { data: customer, error } = await admin
    .from("customers")
    .select(
      "id, first_name, last_name, document_type, document_number, is_active",
    )
    .eq("id", customerId)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    throw new Error("No se pudo consultar el cliente.");
  }

  if (!customer) {
    notFound();
  }

  const notes = await getCustomerNotes(customerId);

  if (!notes) {
    notFound();
  }

  const fullName = `${customer.first_name} ${customer.last_name}`;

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
              Observaciones administrativas
            </h1>

            <p className="text-sm text-ink-body">
              Registra y consulta observaciones internas del cliente.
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
            <UserRound className="size-5 text-primary-600" />
            Información del cliente
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-ink-label">Nombre completo</p>
              <p className="mt-1 font-semibold text-ink-heading">{fullName}</p>
            </div>

            <div>
              <p className="text-xs text-ink-label">Documento</p>
              <p className="mt-1 font-medium text-ink-heading">
                {customer.document_type && customer.document_number
                  ? `${customer.document_type}: ${customer.document_number}`
                  : "No registrado"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Alert variant="info" className="flex items-center gap-2 text-sm">
        <FileText className="size-4 -mt-1" />
        Las observaciones de esta sección son internas y no se muestran en el
        portal del cliente.
      </Alert>

      <CustomerNotes customerId={customerId} notes={notes} />
    </div>
  );
}
