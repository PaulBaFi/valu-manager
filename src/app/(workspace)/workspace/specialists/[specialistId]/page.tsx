import Link from "next/link";
import { notFound } from "next/navigation";

import { CalendarDays, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { cn } from "@/lib/utils";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import { getSpecialistDetail } from "@/modules/specialists/services/specialists.service";
import {
  addExceptionAction,
  addScheduleAction,
  removeExceptionAction,
  removeScheduleAction,
} from "@/modules/specialists/actions/specialist.action";

const days = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export default async function SpecialistDetailPage({
  params,
}: {
  params: Promise<{ specialistId: string }>;
}) {
  const { specialistId } = await params;

  const context = await requirePermission("specialists.view");
  const detail = await getSpecialistDetail(specialistId);

  if (!detail) notFound();

  const canManage = context.roles.includes("admin");
  const s = detail.specialist;

  type SpecialistHistoryRow = (typeof detail.history)[number];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-ink-heading">
              {s.first_name} {s.last_name}
            </h1>
            <Badge variant={s.is_active ? "default" : "outline"}>
              {s.is_active ? "Activo" : "Inactivo"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {s.employment_type === "employee" ? "Trabajador" : "Independiente"}{" "}
            · {s.email || s.phone || "Sin contacto"}
          </p>
        </div>

        {canManage && (
          <Link
            href={`/workspace/specialists/${s.id}/edit`}
            className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          >
            <Pencil className="mr-2 size-4" />
            Editar
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Atenciones completadas</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">
            {detail.productivity?.completed_sessions ?? 0}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Primera atención</CardTitle>
          </CardHeader>
          <CardContent>
            {detail.productivity?.first_session
              ? new Date(detail.productivity.first_session).toLocaleDateString(
                  "es-PE",
                )
              : "Sin registros"}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Última atención</CardTitle>
          </CardHeader>
          <CardContent>
            {detail.productivity?.last_session
              ? new Date(detail.productivity.last_session).toLocaleDateString(
                  "es-PE",
                )
              : "Sin registros"}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Perfil profesional</CardTitle>
        </CardHeader>
        <CardContent className="whitespace-pre-wrap text-sm text-muted-foreground">
          {s.bio || "Sin descripción."}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CalendarDays className="size-5" /> Agenda y disponibilidad
        </h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Horarios semanales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {detail.schedules.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between border-b pb-2 text-sm"
                >
                  <span>
                    {days[row.weekday ?? 0]} · {row.start_time.slice(0, 5)}–
                    {row.end_time.slice(0, 5)}
                    {row.break_start
                      ? ` (descanso ${row.break_start.slice(0, 5)}–${row.break_end?.slice(0, 5)})`
                      : ""}
                  </span>
                  {canManage && (
                    <form
                      action={removeScheduleAction.bind(null, row.id, s.id)}
                    >
                      <Button size="sm" variant="ghost">
                        Quitar
                      </Button>
                    </form>
                  )}
                </div>
              ))}
              {!detail.schedules.length && (
                <p className="text-sm text-muted-foreground">
                  Sin horarios configurados.
                </p>
              )}
              {canManage && (
                <form
                  action={addScheduleAction}
                  className="grid gap-2 border-t pt-3 sm:grid-cols-2"
                >
                  <input type="hidden" name="specialist_id" value={s.id} />
                  <select
                    name="weekday"
                    className="h-10 rounded-md border bg-background px-3"
                  >
                    {days.map((d, i) => (
                      <option key={i} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <InputTime name="start_time" label="Inicio" />
                  <InputTime name="end_time" label="Fin" />
                  <InputTime name="break_start" label="Descanso desde" />
                  <InputTime name="break_end" label="Descanso hasta" />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="is_available" defaultChecked />
                    Disponible
                  </label>
                  <Button className="sm:col-span-2">Agregar horario</Button>
                </form>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Descansos, vacaciones y ausencias</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {detail.exceptions.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between border-b pb-2 text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {row.exception_date} · {row.exception_type}
                    </p>
                    <p className="text-muted-foreground">
                      {row.reason || "Sin motivo"}
                    </p>
                  </div>
                  {canManage && (
                    <form
                      action={removeExceptionAction.bind(null, row.id, s.id)}
                    >
                      <Button size="sm" variant="ghost">
                        Quitar
                      </Button>
                    </form>
                  )}
                </div>
              ))}
              {!detail.exceptions.length && (
                <p className="text-sm text-muted-foreground">
                  Sin excepciones registradas.
                </p>
              )}
              {canManage && (
                <form
                  action={addExceptionAction}
                  className="grid gap-2 border-t pt-3"
                >
                  <input type="hidden" name="specialist_id" value={s.id} />
                  <input
                    name="exception_date"
                    type="date"
                    required
                    className="h-10 rounded-md border bg-background px-3"
                  />
                  <select
                    name="exception_type"
                    className="h-10 rounded-md border bg-background px-3"
                  >
                    <option value="unavailable">
                      No disponible / descanso
                    </option>
                    <option value="custom_hours">Horario personalizado</option>
                    <option value="holiday">Feriado</option>
                    <option value="vacation">Vacaciones</option>
                    <option value="leave">Permiso / ausencia</option>
                    <option value="blocked">Bloqueo</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <InputTime name="start_time" label="Desde (opcional)" />
                    <InputTime name="end_time" label="Hasta (opcional)" />
                  </div>
                  <input
                    name="reason"
                    placeholder="Motivo"
                    className="h-10 rounded-md border bg-background px-3"
                  />
                  <Button>Registrar excepción</Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Atenciones realizadas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {detail.history.map((row: SpecialistHistoryRow) => (
            <div
              key={row.session_id}
              className="flex flex-col justify-between gap-1 border-b pb-3 text-sm sm:flex-row"
            >
              <div>
                <p className="font-medium">{row.service_name || "Servicio"}</p>
                <p className="text-muted-foreground">
                  Cliente: {row.customer_name || "—"}
                </p>
                {row.result_notes && (
                  <p className="text-muted-foreground">{row.result_notes}</p>
                )}
              </div>
              <span className="text-muted-foreground">
                {row.finished_at
                  ? new Date(row.finished_at).toLocaleString("es-PE")
                  : "Sin finalizar"}
              </span>
            </div>
          ))}
          {!detail.history.length && (
            <p className="text-sm text-muted-foreground">
              No registra atenciones.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InputTime({ name, label }: { name: string; label: string }) {
  return (
    <label className="space-y-1 text-xs text-muted-foreground">
      {label}
      <input
        name={name}
        type="time"
        className="h-10 w-full rounded-md border bg-background px-3 text-sm text-foreground"
      />
    </label>
  );
}
