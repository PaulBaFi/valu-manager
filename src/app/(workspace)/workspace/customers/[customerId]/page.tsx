import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FileText,
  History,
  Mail,
  Phone,
  UserRound,
  Wallet,
  MessageSquareText,
  Link2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { getCustomerHistory } from "@/modules/customers/services/customer-history.service";

interface CustomerHistoryPageProps {
  params: Promise<{
    customerId: string;
  }>;
}

function formatDate(value: string | null) {
  if (!value) return "No registrado";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

function formatDateTime(value: string | null) {
  if (!value) return "No registrado";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

export default async function CustomerHistoryPage({
  params,
}: CustomerHistoryPageProps) {
  const { customerId } = await params;

  const result = await getCustomerHistory(customerId);

  if (!result) {
    notFound();
  }

  const { customer, sessions, total } = result;
  const fullName = `${customer.first_name} ${customer.last_name}`;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <Link
          href="/workspace/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-body transition-colors hover:text-primary-600"
        >
          <ArrowLeft className="size-4" />
          Volver a clientes
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
              Historial de atención
            </h1>

            <p className="text-sm text-ink-body">
              Consulta las atenciones registradas para este cliente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/workspace/customers/${customer.id}/appointments`}
              className="inline-flex items-center gap-2 rounded-xl border border-line-base bg-surface-card px-4 py-2 text-sm font-medium text-ink-heading transition-colors hover:bg-surface-accent"
            >
              <CalendarDays className="size-4" />
              Ver citas
            </Link>

            <Link
              href={`/workspace/customers/${customer.id}/payments`}
              className="inline-flex items-center gap-2 rounded-xl border border-line-base bg-surface-card px-4 py-2 text-sm font-medium text-ink-heading transition-colors hover:bg-surface-accent"
            >
              <Wallet className="size-4" />
              Ver pagos y saldos
            </Link>

            <Link
              href={`/workspace/customers/${customer.id}/notes`}
              className="inline-flex items-center gap-2 rounded-xl border border-line-base bg-surface-card px-4 py-2 text-sm font-medium text-ink-heading transition-colors hover:bg-surface-accent"
            >
              <MessageSquareText className="size-4" />
              Observaciones
            </Link>

            <Link
              href={`/workspace/customers/${customer.id}/account`}
              className="inline-flex items-center gap-2 rounded-xl border border-line-base bg-surface-card px-4 py-2 text-sm font-medium text-ink-heading transition-colors hover:bg-surface-accent"
            >
              <Link2 className="size-4" />
              Cuenta del portal
            </Link>
          </div>
        </div>
      </div>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="flex gap-8 items-center justify-between">
            <div className="flex items-center gap-2 text-base">
              <UserRound className="size-5 text-primary-600" />
              Información del cliente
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
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="gap-2">
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <History className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">Atenciones registradas</p>
              <p className="text-2xl font-bold tabular-nums text-ink-heading">
                {total}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-2">
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-surface-accent text-ink-body">
              <CalendarDays className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">Cliente registrado desde</p>
              <p className="font-semibold text-ink-heading">
                {formatDate(customer.created_at)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="gap-0 overflow-hidden">
        <CardHeader className="border-b border-line-base">
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="size-5 text-primary-600" />
            Registro de atenciones
          </CardTitle>

          <p className="text-xs text-ink-body">
            {total > 0
              ? `Mostrando ${sessions.length} de ${total} atenciones.`
              : "Todavía no existen atenciones registradas."}
          </p>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          {sessions.length > 0 ? (
            <div className="space-y-5">
              {sessions.map((session) => (
                <div
                  key={session.session_id}
                  className="relative border-l-2 border-line-base pb-2 pl-5 last:border-transparent"
                >
                  <div className="absolute -left-[7px] top-1 size-3 rounded-full border-2 border-primary-500 bg-surface-card" />

                  <div className="space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="font-semibold text-ink-heading">
                          {session.service_name || "Servicio no especificado"}
                        </h3>

                        <p className="mt-1 text-xs text-ink-body">
                          {formatDateTime(session.started_at)}
                        </p>
                      </div>

                      <Badge variant="outline" className="w-fit">
                        {session.status || "Sin estado"}
                      </Badge>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-sm text-ink-body">
                        <UserRound className="size-4 shrink-0 text-ink-label" />
                        <span>
                          Especialista:{" "}
                          <strong className="font-medium text-ink-heading">
                            {session.specialist_name || "No asignado"}
                          </strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-ink-body">
                        <Clock3 className="size-4 shrink-0 text-ink-label" />
                        <span>
                          Finalización:{" "}
                          <strong className="font-medium text-ink-heading">
                            {formatDateTime(session.finished_at)}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {session.result_notes && (
                      <div className="rounded-lg bg-surface-accent p-3">
                        <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-ink-heading">
                          <FileText className="size-3.5" />
                          Resultado de la atención
                        </p>

                        <p className="whitespace-pre-wrap text-sm text-ink-body">
                          {session.result_notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
              <History className="size-9 text-ink-label" />

              <p className="font-semibold text-ink-heading">
                Sin historial de atención
              </p>

              <p className="max-w-sm text-sm text-ink-body">
                Las atenciones registradas para este cliente aparecerán aquí.
              </p>
            </div>
          )}

          {total > sessions.length && (
            <p className="mt-5 text-center text-xs text-ink-label">
              Se muestran las últimas {sessions.length} atenciones.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
