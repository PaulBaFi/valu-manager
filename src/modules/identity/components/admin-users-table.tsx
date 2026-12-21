"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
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

import type { AdminUser } from "../types/admin-users.types";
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

const PAGE_SIZE = 10;
const DEBOUNCE_DELAY = 400;

type StatusFilter = "all" | "active" | "inactive";
type EmailFilter = "all" | "verified" | "pending";

interface AdminUsersTableProps {
  users: AdminUser[];
}

const selectClassName =
  "h-10 cursor-pointer rounded-xl border border-line-base bg-surface-card px-3 text-xs font-medium text-ink-heading shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 outline-none hover:border-line-accent hover:bg-surface-accent/60 focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100";

function getInitials(firstName: string | null, lastName: string | null) {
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
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
  }).format(new Date(date));
}

export function AdminUsersTable({ users }: AdminUsersTableProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [emailFilter, setEmailFilter] = useState<EmailFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState<UserStatusFeedback | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim().toLowerCase());
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timeout);
  }, [search]);

  const roleOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const user of users) {
      for (const role of user.roles) {
        if (role) {
          map.set(role, role);
        }
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [users]);

  function updateFilter<T>(setter: (value: T) => void, value: T) {
    setter(value);
    setCurrentPage(1);
  }

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (roleFilter !== "all") {
        if (roleFilter === "none") {
          if (user.roles.length > 0) return false;
        } else if (!user.roles.includes(roleFilter)) {
          return false;
        }
      }

      if (statusFilter === "active" && !user.isActive) return false;
      if (statusFilter === "inactive" && user.isActive) return false;

      if (emailFilter === "verified" && !user.emailConfirmedAt) return false;
      if (emailFilter === "pending" && user.emailConfirmedAt) return false;

      if (!debouncedSearch) return true;

      const searchableText = [
        user.firstName,
        user.lastName,
        user.email,
        user.phone,
        ...user.roles,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(debouncedSearch);
    });
  }, [users, debouncedSearch, roleFilter, statusFilter, emailFilter]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    roleFilter !== "all" ||
    statusFilter !== "all" ||
    emailFilter !== "all";

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  const startRecord =
    filteredUsers.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;

  const endRecord = Math.min(safePage * PAGE_SIZE, filteredUsers.length);

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setEmailFilter("all");
    setCurrentPage(1);
  }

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
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar por nombre, correo, teléfono o rol..."
              className="px-10!"
              aria-label="Buscar usuarios"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-ink-label transition-colors hover:bg-surface-accent hover:text-ink-heading"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(event) =>
                updateFilter(setRoleFilter, event.target.value)
              }
              aria-label="Filtrar por rol"
              className={selectClassName}
            >
              <option value="all">Todos los roles</option>
              {roleOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
              <option value="none">Sin rol</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                updateFilter(
                  setStatusFilter,
                  event.target.value as StatusFilter,
                )
              }
              aria-label="Filtrar por estado de cuenta"
              className={selectClassName}
            >
              <option value="all">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>

            <select
              value={emailFilter}
              onChange={(event) =>
                updateFilter(setEmailFilter, event.target.value as EmailFilter)
              }
              aria-label="Filtrar por verificación de correo"
              className={selectClassName}
            >
              <option value="all">Correo: todos</option>
              <option value="verified">Verificados</option>
              <option value="pending">Pendientes</option>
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
        </CardHeader>

        <CardContent className="p-0">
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
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => {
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

                            <div onClick={(e) => e.stopPropagation()}>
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
                  <TableCell colSpan={6} className="h-40 text-center">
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
              {filteredUsers.length}
            </span>{" "}
            usuarios
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            >
              <ChevronLeft className="size-4" />
              Anterior
            </Button>

            <span className="min-w-24 text-center text-xs text-ink-body">
              Página{" "}
              <span className="font-semibold text-ink-heading">{safePage}</span>{" "}
              de{" "}
              <span className="font-semibold text-ink-heading">
                {totalPages}
              </span>
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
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
