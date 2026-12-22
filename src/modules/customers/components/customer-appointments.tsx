"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock3, Scissors, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { CustomerAppointment } from "../services/customer-appointments.service";

interface CustomerAppointmentsProps {
  appointments: CustomerAppointment[];
}

type AppointmentStatusFilter =
  | "all"
  | "requested"
  | "pending_payment"
  | "confirmed"
  | "confirmed_without_deposit"
  | "waiting"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

const statusLabels: Record<string, string> = {
  requested: "Solicitada",
  pending_payment: "Pendiente de pago",
  confirmed: "Confirmada",
  confirmed_without_deposit: "Confirmada sin anticipo",
  waiting: "En espera",
  in_progress: "En atención",
  completed: "Finalizada",
  cancelled: "Cancelada",
  no_show: "No asistió",
};

const statusStyles: Record<string, string> = {
  requested: "border-info-400 bg-info-50 text-info-600",
  pending_payment: "border-alert-400 bg-alert-50 text-alert-600",
  confirmed: "border-success-400 bg-success-50 text-success-600",
  confirmed_without_deposit:
    "border-success-400 bg-success-50 text-success-600",
  waiting: "border-info-400 bg-info-50 text-info-600",
  in_progress: "border-primary-500 bg-primary-100 text-primary-600",
  completed: "border-success-400 bg-success-50 text-success-600",
  cancelled: "border-danger-400 bg-danger-50 text-danger-600",
  no_show: "border-danger-400 bg-danger-50 text-danger-600",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "full",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

function formatCurrency(value: number | null) {
  if (value === null) return "No especificado";

  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
}

function getStatusLabel(status: string | null) {
  if (!status) return "Sin estado";

  return statusLabels[status] ?? status;
}

function AppointmentCard({
  appointment,
}: {
  appointment: CustomerAppointment;
}) {
  const status = appointment.status ?? "";

  return (
    <Card className="gap-0 overflow-hidden">
      <CardHeader className="flex flex-col gap-3 border-b border-line-base sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base">
            Cita #{appointment.appointment_number}
          </CardTitle>

          <p className="flex items-center gap-2 text-sm text-ink-body">
            <CalendarDays className="size-4 shrink-0 text-ink-label" />
            {formatDate(appointment.starts_at)}
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            statusStyles[status] ??
            "w-fit border-line-base bg-surface-accent text-ink-body"
          }
        >
          {getStatusLabel(appointment.status)}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-sm text-ink-body">
          <Clock3 className="size-4 shrink-0 text-ink-label" />
          <span>
            {formatTime(appointment.starts_at)} –{" "}
            {formatTime(appointment.ends_at)}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-heading">
              <Scissors className="size-4 text-primary-600" />
              Servicios
            </p>

            {appointment.services.length > 0 ? (
              <ul className="space-y-1">
                {appointment.services.map((service) => (
                  <li key={service} className="text-sm text-ink-body">
                    {service}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-label">
                Sin servicios registrados
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-heading">
              <UserRound className="size-4 text-primary-600" />
              Especialistas
            </p>

            {appointment.specialists.length > 0 ? (
              <ul className="space-y-1">
                {appointment.specialists.map((specialist) => (
                  <li key={specialist} className="text-sm text-ink-body">
                    {specialist}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-label">
                Sin asignación registrada
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-3 border-t border-line-base pt-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-ink-label">Total cotizado</p>
            <p className="mt-1 font-semibold text-ink-heading">
              {formatCurrency(appointment.quoted_total)}
            </p>
          </div>

          <div>
            <p className="text-xs text-ink-label">Total final</p>
            <p className="mt-1 font-semibold text-ink-heading">
              {formatCurrency(appointment.final_total)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CustomerAppointments({
  appointments,
}: CustomerAppointmentsProps) {
  const [statusFilter, setStatusFilter] =
    useState<AppointmentStatusFilter>("all");

  const now = Date.now();

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      if (statusFilter === "all") return true;
      return appointment.status === statusFilter;
    });
  }, [appointments, statusFilter]);

  const upcomingAppointments = filteredAppointments.filter(
    (appointment) => new Date(appointment.starts_at).getTime() >= now,
  );

  const previousAppointments = filteredAppointments.filter(
    (appointment) => new Date(appointment.starts_at).getTime() < now,
  );

  const selectClassName =
    "h-10 w-full rounded-xl border border-line-base bg-surface-card px-3 text-sm text-ink-heading outline-none focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100 sm:w-64";

  return (
    <div className="space-y-6">
      <Card className="gap-3">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink-heading">
              Filtrar citas por estado
            </p>
            <p className="text-xs text-ink-body">
              {filteredAppointments.length} de {appointments.length} citas
            </p>
          </div>

          <select
            aria-label="Filtrar citas por estado"
            className={selectClassName}
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as AppointmentStatusFilter)
            }
          >
            <option value="all">Todos los estados</option>
            <option value="requested">Solicitada</option>
            <option value="pending_payment">Pendiente de pago</option>
            <option value="confirmed">Confirmada</option>
            <option value="confirmed_without_deposit">
              Confirmada sin anticipo
            </option>
            <option value="waiting">En espera</option>
            <option value="in_progress">En atención</option>
            <option value="completed">Finalizada</option>
            <option value="cancelled">Cancelada</option>
            <option value="no_show">No asistió</option>
          </select>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink-heading">
            Próximas citas
          </h2>
          <Badge variant="secondary">{upcomingAppointments.length}</Badge>
        </div>

        {upcomingAppointments.length > 0 ? (
          <div className="grid gap-4">
            {upcomingAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-36 flex-col items-center justify-center gap-2 text-center">
              <CalendarDays className="size-8 text-ink-label" />
              <p className="font-semibold text-ink-heading">
                No hay próximas citas
              </p>
              <p className="text-sm text-ink-body">
                No se encontraron citas futuras con el filtro seleccionado.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink-heading">
            Citas anteriores
          </h2>
          <Badge variant="secondary">{previousAppointments.length}</Badge>
        </div>

        {previousAppointments.length > 0 ? (
          <div className="grid gap-4">
            {previousAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-36 flex-col items-center justify-center gap-2 text-center">
              <Clock3 className="size-8 text-ink-label" />
              <p className="font-semibold text-ink-heading">
                No hay citas anteriores
              </p>
              <p className="text-sm text-ink-body">
                Las citas anteriores aparecerán en esta sección.
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
