"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Mail,
  MoreHorizontal,
  Pencil,
  Phone,
  RotateCcw,
  Search,
  UserRound,
  Users,
  X,
} from "lucide-react";

import type {
  CustomersResult,
  CustomerStatusFilter,
} from "../types/customer.types";

import { DeactivateCustomerDialog } from "./deactivate-customer-dialog";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CustomersTableProps {
  result: CustomersResult;
  search: string;
  status: CustomerStatusFilter;
}

interface FiltersState {
  searchValue: string;
  statusValue: CustomerStatusFilter;
  previousSearch: string;
  previousStatus: CustomerStatusFilter;
}

const selectClassName =
  "h-12 cursor-pointer rounded-xl border border-line-base bg-surface-card px-3 text-xs font-medium text-ink-heading shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 outline-none hover:border-line-accent hover:bg-surface-accent/60 focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100";

function getInitials(firstName?: string | null, lastName?: string | null) {
  const fullName = [firstName, lastName].filter(Boolean).join(" ");

  return (
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "C"
  );
}

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
  }).format(new Date(date));
}

function buildFilterUrl(search: string, status: CustomerStatusFilter) {
  const params = new URLSearchParams();
  const trimmedSearch = search.trim();

  if (trimmedSearch) {
    params.set("q", trimmedSearch);
  }

  if (status !== "all") {
    params.set("status", status);
  }

  const queryString = params.toString();

  return queryString
    ? `/workspace/customers?${queryString}`
    : "/workspace/customers";
}

function buildPageUrl(
  page: number,
  search: string,
  status: CustomerStatusFilter,
) {
  const params = new URLSearchParams();
  const trimmedSearch = search.trim();

  if (trimmedSearch) {
    params.set("q", trimmedSearch);
  }

  if (status !== "all") {
    params.set("status", status);
  }

  params.set("page", String(page));

  return `/workspace/customers?${params.toString()}`;
}

export function CustomersTable({
  result,
  search,
  status,
}: CustomersTableProps) {
  const router = useRouter();

  const { customers, total, page, totalPages } = result;

  const [filters, setFilters] = useState<FiltersState>({
    searchValue: search,
    statusValue: status,
    previousSearch: search,
    previousStatus: status,
  });

  const { searchValue, statusValue } = filters;

  // Sincronizar el estado cuando cambian los parámetros recibidos desde la URL.
  // Esta actualización condicional evita utilizar un efecto para sincronizar props.
  if (filters.previousSearch !== search || filters.previousStatus !== status) {
    setFilters({
      searchValue: search,
      statusValue: status,
      previousSearch: search,
      previousStatus: status,
    });
  }

  // Aplicar búsqueda y filtros después de 400 ms sin cambios.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nextUrl = buildFilterUrl(searchValue, statusValue);

      router.replace(nextUrl, {
        scroll: false,
      });
    }, 400);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [searchValue, statusValue, router]);

  const startRecord = total === 0 ? 0 : (page - 1) * result.pageSize + 1;

  const endRecord = Math.min(page * result.pageSize, total);

  const hasActiveFilters = Boolean(searchValue.trim()) || statusValue !== "all";

  function handleSearchChange(value: string) {
    setFilters((current) => ({
      ...current,
      searchValue: value,
    }));
  }

  function handleStatusChange(nextStatus: CustomerStatusFilter) {
    setFilters((current) => ({
      ...current,
      statusValue: nextStatus,
    }));
  }

  function handleClearSearch() {
    setFilters((current) => ({
      ...current,
      searchValue: "",
    }));
  }

  function resetFilters() {
    setFilters((current) => ({
      ...current,
      searchValue: "",
      statusValue: "all",
    }));
  }

  return (
    <Card className="overflow-hidden gap-0">
      <CardHeader className="flex flex-col gap-3 border-b border-line-base lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:flex-1">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-label" />

            <Input
              name="q"
              value={searchValue}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Buscar por nombre, documento o teléfono..."
              className="px-10!"
              aria-label="Buscar clientes"
            />

            {searchValue && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-label transition-colors hover:bg-surface-accent hover:text-ink-heading"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              name="status"
              value={statusValue}
              onChange={(event) =>
                handleStatusChange(event.target.value as CustomerStatusFilter)
              }
              aria-label="Filtrar por estado"
              className={selectClassName}
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={resetFilters}
                className="h-10 rounded-xl px-3 text-xs"
              >
                <RotateCcw className="size-3.5" />
                Limpiar
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Nacimiento</TableHead>
              <TableHead>Registro</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {customers.length > 0 ? (
              customers.map((customer) => {
                const fullName =
                  [customer.first_name, customer.last_name]
                    .filter(Boolean)
                    .join(" ") || "Sin nombre";

                return (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex min-w-52 items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-600 ring-1 ring-primary-500/20">
                          {getInitials(customer.first_name, customer.last_name)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-heading">
                            {fullName}
                          </p>
                          <p className="truncate text-xs text-ink-label">
                            {customer.email || "Sin correo"}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <p className="flex items-center gap-1.5 font-medium text-ink-heading">
                          <FileText className="size-3.5 shrink-0 text-ink-label" />
                          <span>{customer.document_type || "—"}</span>
                        </p>

                        <p className="tabular-nums text-ink-body">
                          {customer.document_number || "Sin documento"}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <p className="flex items-center gap-2 text-ink-heading">
                          <Phone className="size-3.5 shrink-0 text-ink-label" />
                          <span className="tabular-nums">
                            {customer.phone || "Sin teléfono"}
                          </span>
                        </p>

                        <p className="flex items-center gap-2 text-ink-label">
                          <Mail className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {customer.email || "Sin correo"}
                          </span>
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="tabular-nums text-xs text-ink-body">
                      {formatDate(customer.birth_date)}
                    </TableCell>

                    <TableCell className="tabular-nums text-xs text-ink-body">
                      {formatDate(customer.created_at)}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          customer.is_active
                            ? "border-success-400 bg-success-50 text-success-600"
                            : "border-danger-400 bg-danger-50 text-danger-600"
                        }
                      >
                        {customer.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8 rounded-lg text-ink-body hover:bg-surface-accent hover:text-ink-heading"
                              aria-label={`Acciones de ${fullName}`}
                            />
                          }
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="end"
                          className="w-48 rounded-xl border border-line-base bg-surface-card p-1 text-ink-heading shadow-[0_10px_24px_rgba(46,31,21,0.12)]"
                        >
                          <DropdownMenuGroup>
                            <DropdownMenuItem
                              render={
                                <Link
                                  href={`/workspace/customers/${customer.id}`}
                                />
                              }
                              className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-ink-heading focus:bg-surface-accent focus:text-ink-heading"
                            >
                              <UserRound className="mr-2 size-4 text-ink-label" />
                              Ver ficha
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              render={
                                <Link
                                  href={`/workspace/customers/${customer.id}/edit`}
                                />
                              }
                              className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-ink-heading focus:bg-surface-accent focus:text-ink-heading"
                            >
                              <Pencil className="mr-2 size-4 text-ink-label" />
                              Editar datos
                            </DropdownMenuItem>

                            {customer.is_active && (
                              <DeactivateCustomerDialog
                                customerId={customer.id}
                                customerName={fullName}
                              />
                            )}
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="h-40 text-center">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <Users className="size-7 text-ink-label opacity-70" />

                    <p className="text-sm font-semibold text-ink-heading">
                      No se encontraron clientes
                    </p>

                    <p className="text-xs text-ink-body">
                      Ajusta los filtros o prueba con otro término de búsqueda.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-body">
          Mostrando{" "}
          <span className="font-semibold text-ink-heading tabular-nums">
            {startRecord}–{endRecord}
          </span>{" "}
          de{" "}
          <span className="font-semibold text-ink-heading tabular-nums">
            {total}
          </span>{" "}
          clientes
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            render={
              page <= 1 ? undefined : (
                <Link
                  href={buildPageUrl(
                    Math.max(1, page - 1),
                    searchValue,
                    statusValue,
                  )}
                />
              )
            }
          >
            <ChevronLeft className="size-4" />
            Anterior
          </Button>

          <span className="min-w-24 text-center text-xs text-ink-body">
            Página{" "}
            <span className="font-semibold text-ink-heading">{page}</span> de{" "}
            <span className="font-semibold text-ink-heading">{totalPages}</span>
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            render={
              page >= totalPages ? undefined : (
                <Link
                  href={buildPageUrl(
                    Math.min(totalPages, page + 1),
                    searchValue,
                    statusValue,
                  )}
                />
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
