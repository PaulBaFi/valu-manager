import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Repeat2,
  Search,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { RecurrentCustomersResult } from "../types/customer-recurrence.types";

interface RecurrentCustomersTableProps {
  result: RecurrentCustomersResult;
  search: string;
}

function formatDate(value: string | null): string {
  if (!value) return "Sin citas registradas";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

function buildPageUrl(page: number, search: string): string {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("q", search.trim());
  }

  params.set("page", String(page));

  return `/workspace/customers/recurrent?${params.toString()}`;
}

export function RecurrentCustomersTable({
  result,
  search,
}: RecurrentCustomersTableProps) {
  const { customers, total, page, pageSize, totalPages } = result;

  const startRecord = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, total);

  return (
    <Card className="overflow-hidden gap-0">
      <CardHeader className="border-b border-line-base">
        <form
          action="/workspace/customers/recurrent"
          method="GET"
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-label" />

            <Input
              name="q"
              defaultValue={search}
              placeholder="Buscar por nombre, teléfono o correo..."
              aria-label="Buscar clientes recurrentes"
              className="px-10!"
            />
          </div>

          <Button type="submit" size="sm" className="w-full sm:w-fit">
            Buscar
          </Button>

          {search && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              render={<Link href="/workspace/customers/recurrent" />}
              className="w-full sm:w-fit"
            >
              Limpiar
            </Button>
          )}
        </form>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead className="text-center">Citas totales</TableHead>
                <TableHead className="text-center">Finalizadas</TableHead>
                <TableHead>Última cita</TableHead>
                <TableHead className="text-right">Ficha</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {customers.length > 0 ? (
                customers.map((customer) => {
                  if (!customer.id) return null;

                  const fullName =
                    [customer.first_name, customer.last_name]
                      .filter(Boolean)
                      .join(" ") || "Cliente sin nombre";

                  return (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex min-w-48 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                            <Users className="size-4" />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink-heading">
                              {fullName}
                            </p>

                            <Badge
                              variant="outline"
                              className="mt-1 border-success-400 bg-success-50 text-success-600"
                            >
                              <Repeat2 className="mr-1 size-3" />
                              Recurrente
                            </Badge>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1 text-xs">
                          <p className="flex items-center gap-2 text-ink-heading">
                            <Phone className="size-3.5 shrink-0 text-ink-label" />
                            {customer.phone || "Sin teléfono"}
                          </p>

                          <p className="flex items-center gap-2 text-ink-body">
                            <Mail className="size-3.5 shrink-0 text-ink-label" />
                            <span className="max-w-48 truncate">
                              {customer.email || "Sin correo"}
                            </span>
                          </p>
                        </div>
                      </TableCell>

                      <TableCell className="text-center">
                        <span className="font-semibold tabular-nums text-ink-heading">
                          {customer.appointment_count ?? 0}
                        </span>
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge
                          variant="outline"
                          className="border-success-400 bg-success-50 text-success-600"
                        >
                          {customer.completed_appointments ?? 0}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-xs text-ink-body">
                        {formatDate(customer.last_appointment)}
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          render={
                            <Link
                              href={`/workspace/customers/${customer.id}`}
                            />
                          }
                        >
                          Ver ficha
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-44 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Repeat2 className="size-8 text-ink-label" />

                      <p className="font-semibold text-ink-heading">
                        No se encontraron clientes recurrentes
                      </p>

                      <p className="max-w-sm text-xs text-ink-body">
                        {search
                          ? "Prueba con otro término de búsqueda."
                          : "Todavía no hay clientes con dos o más citas finalizadas."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-body">
          Mostrando{" "}
          <span className="font-semibold tabular-nums text-ink-heading">
            {startRecord}–{endRecord}
          </span>{" "}
          de{" "}
          <span className="font-semibold tabular-nums text-ink-heading">
            {total}
          </span>{" "}
          clientes recurrentes
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            render={
              page <= 1 ? undefined : (
                <Link href={buildPageUrl(page - 1, search)} />
              )
            }
          >
            <ChevronLeft className="size-4" />
            Anterior
          </Button>

          <span className="min-w-24 text-center text-xs text-ink-body">
            Página <strong className="text-ink-heading">{page}</strong> de{" "}
            <strong className="text-ink-heading">{totalPages}</strong>
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            render={
              page >= totalPages ? undefined : (
                <Link href={buildPageUrl(page + 1, search)} />
              )
            }
          >
            Siguiente
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
