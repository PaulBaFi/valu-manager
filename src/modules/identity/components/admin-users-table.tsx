"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Mail,
  MoreHorizontal,
  Phone,
  RotateCcw,
  Search,
  Shield,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type {
  AdminUsersEmailFilter,
  AdminUsersResult,
  AdminUsersStatusFilter,
} from "../types/admin-users.types";
import { UserStatusFeedback, UserStatusToggle } from "./user-status-toggle";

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
import { cn } from "cn";

type AdminUsersTableProps = AdminUsersResult;

const DEBOUNCE_DELAY = 350;

const selectClassName =
  "h-10 cursor-pointer rounded-xl border border-line-base bg-surface-card px-3 text-xs font-medium text-ink-heading shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 outline-none hover:border-line-accent hover:bg-surface-accent/60 focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-60";

function getInitials(firstName: string, lastName: string) {
  const fullName = [firstName, lastName].filter(Boolean).join(" ");

  return (
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U"
  );
}

function formatDate(date: string) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
  }).format(parsed);
}

export function AdminUsersTable({
  users,
  total,
  page,
  pageSize,
  totalPages,
  roleOptions,
  filters,
}: AdminUsersTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<UserStatusFeedback | null>(null);

  // Sincroniza el valor local cuando se navega con atrás/adelante del navegador.
  const [searchState, setSearchState] = useState({
    value: filters.search,
    serverValue: filters.search,
  });

  if (searchState.serverValue !== filters.search) {
    setSearchState({
      value: filters.search,
      serverValue: filters.search,
    });
  }

  const search = searchState.value;
  const isSearchDebouncing = search.trim() !== filters.search;
  const isBusy = isPending || isSearchDebouncing;

  const replaceQuery = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const params = new URLSearchParams(queryString);

      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }

      if (resetPage) params.delete("page");

      const query = params.toString();
      const href = query ? `${pathname}?${query}` : pathname;

      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [pathname, queryString, router, startTransition],
  );

  useEffect(() => {
    const normalizedSearch = search.trim();

    if (normalizedSearch === filters.search) return;

    const timeout = window.setTimeout(() => {
      replaceQuery({ search: normalizedSearch || null });
    }, DEBOUNCE_DELAY);

    return () => window.clearTimeout(timeout);
  }, [search, filters.search, replaceQuery]);

  function updateStatus(value: AdminUsersStatusFilter) {
    replaceQuery({ status: value === "all" ? null : value });
  }

  function updateEmail(value: AdminUsersEmailFilter) {
    replaceQuery({ email: value === "all" ? null : value });
  }

  function updateRole(value: string) {
    replaceQuery({ role: value === "all" ? null : value });
  }

  function goToPage(nextPage: number) {
    replaceQuery({ page: nextPage <= 1 ? null : String(nextPage) }, false);
  }

  function resetFilters() {
    setSearchState({ value: "", serverValue: filters.search });
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  }

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.role) ||
    filters.status !== "all" ||
    filters.email !== "all";

  const startRecord = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, total);

  return (
    <>
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-[0_1px_2px_rgba(46,31,21,0.04)]",
            feedback.success
              ? "border-success-400 bg-success-50 text-success-600"
              : "border-danger-400 bg-danger-50 text-danger-600",
          )}
        >
          <div className="flex items-center gap-2">
            {feedback.success ? (
              <CheckCircle2 className="size-4 shrink-0" />
            ) : (
              <AlertCircle className="size-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer rounded-md p-1 transition-colors hover:bg-black/5"
            aria-label="Cerrar notificación"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      <Card className="overflow-hidden gap-0">
        <CardHeader className="flex flex-col gap-3 border-b border-line-base lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-label" />

            <Input
              value={search}
              onChange={(event) => {
                setSearchState((current) => ({
                  ...current,
                  value: event.target.value,
                }));
              }}
              placeholder="Buscar por nombre, correo o teléfono..."
              className="px-10!"
              aria-label="Buscar usuarios"
              aria-describedby="users-search-status"
            />

            {search && (
              <button
                type="button"
                onClick={() =>
                  setSearchState((current) => ({
                    ...current,
                    value: "",
                  }))
                }
                className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-label transition-colors hover:bg-surface-accent hover:text-ink-heading"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filters.role || "all"}
              onChange={(event) => updateRole(event.target.value)}
              aria-label="Filtrar por rol"
              className={selectClassName}
              disabled={isPending}
            >
              <option value="all">Todos los roles</option>
              {roleOptions.map((role) => (
                <option key={role.code} value={role.code}>
                  {role.name}
                </option>
              ))}
            </select>

            <select
              value={filters.status}
              onChange={(event) =>
                updateStatus(event.target.value as AdminUsersStatusFilter)
              }
              aria-label="Filtrar por estado de cuenta"
              className={selectClassName}
              disabled={isPending}
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>

            <select
              value={filters.email}
              onChange={(event) =>
                updateEmail(event.target.value as AdminUsersEmailFilter)
              }
              aria-label="Filtrar por verificación de correo"
              className={selectClassName}
              disabled={isPending}
            >
              <option value="all">Correo: todos</option>
              <option value="verified">Verificados</option>
              <option value="pending">Pendientes</option>
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                disabled={isPending}
                className="h-10 rounded-xl px-3 text-xs"
              >
                <RotateCcw className="size-3.5" />
                Limpiar
              </Button>
            )}
          </div>

          <div
            id="users-search-status"
            role="status"
            aria-live="polite"
            className="flex min-h-5 items-center gap-2 text-xs text-ink-body lg:absolute lg:top-5 lg:left-[calc(50%-5rem)]"
          >
            {isBusy ? (
              <>
                <LoaderCircle className="size-3.5 animate-spin text-primary-600" />
                <span>
                  {isSearchDebouncing
                    ? "Preparando búsqueda..."
                    : "Actualizando usuarios..."}
                </span>
              </>
            ) : (
              <span className="sr-only">Listado actualizado</span>
            )}
          </div>
        </CardHeader>

        <CardContent
          className={cn(
            "p-0 transition-opacity duration-150",
            isBusy && "opacity-60",
          )}
          aria-busy={isBusy}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.length > 0 ? (
                users.map((user) => {
                  const fullName =
                    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
                    "Sin nombre";

                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex min-w-52 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-600 ring-1 ring-primary-500/20">
                            {getInitials(user.firstName, user.lastName)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink-heading">
                              {fullName}
                            </p>
                            <p className="max-w-44 truncate text-xs text-ink-label">
                              {user.id}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1 text-xs">
                          <p className="flex items-center gap-2 text-ink-heading">
                            <Mail className="size-3.5 shrink-0 text-ink-label" />
                            <span className="truncate">
                              {user.email || "Sin correo"}
                            </span>
                          </p>

                          <p className="flex items-center gap-2 text-ink-body">
                            <Phone className="size-3.5 shrink-0 text-ink-label" />
                            <span className="tabular-nums">
                              {user.phone || "Sin teléfono"}
                            </span>
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.roles.length > 0 ? (
                            user.roles.map((role) => (
                              <Badge
                                key={role}
                                variant="outline"
                                className="border-line-accent bg-surface-accent text-ink-heading"
                              >
                                {role}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-ink-body">
                              Sin rol
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            user.isActive
                              ? "border-success-400 bg-success-50 text-success-600"
                              : "border-danger-400 bg-danger-50 text-danger-600"
                          }
                        >
                          {user.isActive ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            user.emailConfirmedAt
                              ? "border-info-400 bg-info-50 text-info-600"
                              : "border-alert-400 bg-alert-50 text-alert-600"
                          }
                        >
                          {user.emailConfirmedAt ? "Verificado" : "Pendiente"}
                        </Badge>
                      </TableCell>

                      <TableCell className="tabular-nums text-xs text-ink-body">
                        {formatDate(user.createdAt)}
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
                            className="w-52 rounded-xl border border-line-base bg-surface-card p-1 text-ink-heading shadow-[0_10px_24px_rgba(46,31,21,0.12)]"
                          >
                            <DropdownMenuGroup>
                              <DropdownMenuItem
                                render={
                                  <Link
                                    href={`/workspace/admin/users/${user.id}`}
                                  />
                                }
                                className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-ink-heading focus:bg-surface-accent focus:text-ink-heading"
                              >
                                <UserRound className="mr-2 size-4 text-ink-label" />
                                Ver perfil
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                render={
                                  <Link
                                    href={`/workspace/admin/users/${user.id}/roles`}
                                  />
                                }
                                className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-ink-heading focus:bg-surface-accent focus:text-ink-heading"
                              >
                                <Shield className="mr-2 size-4 text-ink-label" />
                                Gestionar roles
                              </DropdownMenuItem>
                            </DropdownMenuGroup>

                            <div onClick={(event) => event.stopPropagation()}>
                              <UserStatusToggle
                                userId={user.id}
                                isActive={user.isActive}
                                onFeedback={setFeedback}
                                className={
                                  user.isActive
                                    ? "flex w-full cursor-pointer items-center rounded-lg px-2.5 py-2 text-xs font-medium text-danger-600 transition-colors hover:bg-danger-50 focus:bg-danger-50 [&_svg]:mr-2 [&_svg]:size-4 [&_svg]:text-danger-600"
                                    : "flex w-full cursor-pointer items-center rounded-lg px-2.5 py-2 text-xs font-medium text-ink-heading transition-colors hover:bg-surface-accent focus:bg-surface-accent [&_svg]:mr-2 [&_svg]:size-4 [&_svg]:text-ink-label"
                                }
                              />
                            </div>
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
                      <p className="text-sm font-medium text-ink-heading">
                        No se encontraron usuarios
                      </p>
                      <p className="text-xs text-ink-body">
                        Ajusta los filtros o prueba con otro término de
                        búsqueda.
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
            usuarios
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || isBusy}
              onClick={() => goToPage(page - 1)}
            >
              <ChevronLeft className="size-4" />
              Anterior
            </Button>

            <span className="min-w-24 text-center text-xs text-ink-body">
              Página{" "}
              <span className="font-semibold text-ink-heading">{page}</span> de{" "}
              <span className="font-semibold text-ink-heading">
                {totalPages}
              </span>
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isBusy}
              onClick={() => goToPage(page + 1)}
            >
              Siguiente
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    </>
  );
}
