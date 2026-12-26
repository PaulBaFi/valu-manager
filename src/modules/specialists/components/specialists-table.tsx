"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

import { toggleSpecialistAction } from "../actions/specialist.action";
import type { SpecialistListItem } from "../types/specialist.types";

export function SpecialistsTable({
  initial,
}: {
  initial: SpecialistListItem[];
}) {
  const [rows, setRows] = useState(initial);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          `${r.first_name} ${r.last_name} ${r.email ?? ""} ${r.phone ?? ""}`
            .toLowerCase()
            .includes(search.toLowerCase()) &&
          (status === "all" ||
            (status === "active" ? r.is_active : !r.is_active)),
      ),
    [rows, search, status],
  );

  const toggle = (r: SpecialistListItem) =>
    startTransition(async () => {
      await toggleSpecialistAction(r.id, !r.is_active);
      setRows((v) =>
        v.map((x) => (x.id === r.id ? { ...x, is_active: !x.is_active } : x)),
      );
    });

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Buscar especialista por nombre, correo o teléfono…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={status} onValueChange={(v) => setStatus(v ?? "all")}>
            <SelectTrigger className="sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filtered.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between gap-3 border-b py-4 sm:flex-row sm:items-center"
          >
            <div>
              <Link
                className="font-semibold text-ink-heading hover:underline"
                href={`/workspace/specialists/${r.id}`}
              >
                {r.first_name} {r.last_name}
              </Link>
              <p className="text-sm text-muted-foreground">
                {r.email || r.phone || "Sin contacto"}
              </p>
              <p className="text-xs text-muted-foreground">
                {r.employment_type === "employee"
                  ? "Trabajador"
                  : "Independiente"}{" "}
                · {r.completedSessions} atenciones completadas
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {r.specialties.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={r.is_active ? "default" : "outline"}>
                {r.is_active ? "Activo" : "Inactivo"}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => toggle(r)}
              >
                {r.is_active ? "Desactivar" : "Activar"}
              </Button>
            </div>
          </div>
        ))}

        {!filtered.length && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No se encontraron especialistas.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
