"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import {
  Ban,
  CheckCircle2,
  Clock3,
  Pencil,
  RotateCcw,
  Search,
  Stethoscope,
  Tags,
  Users,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toggleServiceAction } from "../actions/service.action";
import type { ServiceListItem } from "../types/service.types";

export function ServicesTable({
  initial,
  categories,
}: {
  initial: ServiceListItem[];
  categories: { id: string; name: string }[];
}) {
  const [rows, setRows] = useState(initial);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [pending, startTransition] = useTransition();

  const hasActiveFilters =
    Boolean(search.trim()) || status !== "all" || category !== "all";

  const filtered = useMemo(
    () =>
      rows.filter((row) => {
        const matchesText =
          `${row.name} ${row.description ?? ""} ${row.categoryName}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchesStatus =
          status === "all" ||
          (status === "active" ? row.is_active : !row.is_active);
        const matchesCategory =
          category === "all" || row.category_id === category;
        return matchesText && matchesStatus && matchesCategory;
      }),
    [rows, search, status, category],
  );

  function toggle(row: ServiceListItem) {
    startTransition(async () => {
      await toggleServiceAction(row.id, !row.is_active);
      setRows((current) =>
        current.map((item) =>
          item.id === row.id ? { ...item, is_active: !item.is_active } : item,
        ),
      );
    });
  }

  function resetFilters() {
    setSearch("");
    setStatus("all");
    setCategory("all");
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-5 px-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-label" />
            <Input
              className="h-10 px-10!"
              placeholder="Buscar servicio por nombre, categoría o descripción…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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
            <Select
              value={status}
              onValueChange={(value) => setStatus(value ?? "all")}
            >
              <SelectTrigger className="h-12! w-full sm:w-44">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="active">Activos</SelectItem>
                <SelectItem value="inactive">Inactivos</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={category}
              onValueChange={(value) => setCategory(value ?? "all")}
            >
              <SelectTrigger className="h-12! w-full sm:w-52">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {categories.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={resetFilters}
                className="h-12 rounded-xl px-3 text-xs"
              >
                <RotateCcw className="size-3.5" />
                Limpiar
              </Button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((row) => (
              <article
                key={row.id}
                className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-line-base bg-surface-card p-4 shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 hover:border-line-accent hover:shadow-[0_6px_16px_rgba(46,31,21,0.06)] sm:p-5"
              >
                {/* Contenido superior */}
                <div className="space-y-3">
                  {/* Cabecera: Imagen + Título a la izquierda, Pins/Badges arriba a la derecha */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      {row.image_url ? (
                        <Image
                          src={row.image_url}
                          alt={row.name}
                          width={56}
                          height={56}
                          unoptimized
                          className="size-14 shrink-0 rounded-xl border border-line-base object-cover"
                        />
                      ) : (
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-line-base bg-surface-accent text-ink-label">
                          <Tags className="size-5" />
                        </div>
                      )}

                      <div className="min-w-0 space-y-0.5">
                        <Link
                          href={`/workspace/services/${row.id}/edit`}
                          className="line-clamp-1 font-semibold text-ink-heading transition-colors hover:text-primary-600"
                        >
                          {row.name}
                        </Link>
                        <p className="truncate text-xs font-medium text-ink-label">
                          {row.categoryName}
                        </p>
                      </div>
                    </div>

                    {/* Pins en la parte superior derecha */}
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                      <Badge
                        variant="outline"
                        className={cn(
                          "whitespace-nowrap",
                          row.is_active
                            ? "border-success-400 bg-success-50 text-success-600"
                            : "border-danger-400 bg-danger-50 text-danger-600",
                        )}
                      >
                        {row.is_active ? "Activo" : "Inactivo"}
                      </Badge>

                      <Badge
                        variant="outline"
                        className="whitespace-nowrap border-line-accent bg-surface-accent font-semibold tabular-nums text-ink-heading"
                      >
                        {row.pricing_type === "fixed"
                          ? `S/ ${Number(row.base_price ?? 0).toFixed(2)}`
                          : row.base_price
                            ? `Desde S/ ${Number(row.base_price).toFixed(2)}`
                            : "Precio variable"}
                      </Badge>
                    </div>
                  </div>

                  {/* Descripción */}
                  <p className="line-clamp-2 text-sm leading-relaxed text-ink-body">
                    {row.description || "Sin descripción registrada."}
                  </p>

                  {/* Metadatos secundarios */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-label">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="size-3.5 shrink-0" />
                      {row.duration_minutes
                        ? `${row.duration_minutes} min`
                        : "Duración pendiente"}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5 shrink-0" />
                      {row.specialists.length
                        ? `${row.specialists.length} especialista(s)`
                        : "Sin especialistas"}
                    </span>

                    {row.requires_consultation && (
                      <span className="inline-flex items-center gap-1.5 font-medium text-info-600">
                        <Stethoscope className="size-3.5 shrink-0" />
                        Requiere evaluación
                      </span>
                    )}
                  </div>
                </div>

                {/* Pie de card: Botones en la parte inferior izquierda */}
                <div className="flex items-center justify-start gap-2 border-t border-line-base/70 pt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg px-3 text-xs"
                    render={
                      <Link href={`/workspace/services/${row.id}/edit`} />
                    }
                  >
                    <Pencil className="size-3.5" />
                    Editar
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => toggle(row)}
                    className={cn(
                      "h-8 rounded-lg px-3 text-xs transition-colors",
                      row.is_active
                        ? "border-danger-400/60 text-danger-600 hover:bg-danger-50 hover:text-danger-600"
                        : "border-success-400/60 text-success-600 hover:bg-success-50 hover:text-success-600",
                    )}
                  >
                    {row.is_active ? (
                      <Ban className="size-3.5" />
                    ) : (
                      <CheckCircle2 className="size-3.5" />
                    )}
                    {row.is_active ? "Desactivar" : "Activar"}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-48 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line-base bg-surface-base/50 text-center">
            <Tags className="size-8 text-ink-label opacity-70" />
            <p className="text-sm font-semibold text-ink-heading">
              No se encontraron servicios
            </p>
            <p className="text-xs text-ink-body">
              Ajusta los filtros o prueba con otro término de búsqueda.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
