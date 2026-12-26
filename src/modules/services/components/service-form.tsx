"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveServiceAction } from "../actions/service.action";
import { initialServiceFormState } from "../types/service.types";
import type { ServiceFormOptions } from "../types/service.types";

interface InitialService {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  pricing_type: string | null;
  base_price: number | null;
  duration_minutes: number | null;
  buffer_minutes: number | null;
  image_url: string | null;
  requires_consultation: boolean | null;
  specialistIds: string[];
}

export function ServiceForm({
  options,
  initial,
}: {
  options: ServiceFormOptions;
  initial?: InitialService;
}) {
  const [state, action, pending] = useActionState(
    saveServiceAction,
    initialServiceFormState,
  );
  const router = useRouter();
  useEffect(() => {
    if (state.success && state.serviceId) router.push("/workspace/services");
  }, [state.success, state.serviceId, router]);
  return (
    <form action={action} className="space-y-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <Card>
        <CardHeader>
          <CardTitle>Información general</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre del servicio *</Label>
            <Input
              id="name"
              name="name"
              required
              minLength={2}
              maxLength={150}
              defaultValue={initial?.name ?? ""}
            />
            {state.errors?.name?.[0] && (
              <p className="text-sm text-destructive">{state.errors.name[0]}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Categoría *</Label>
            <Select
              name="category_id"
              defaultValue={initial?.category_id ?? ""}
              required
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona categoría" />
              </SelectTrigger>
              <SelectContent>
                {options.categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {state.errors?.category_id?.[0] && (
              <p className="text-sm text-destructive">
                {state.errors.category_id[0]}
              </p>
            )}
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              maxLength={3000}
              defaultValue={initial?.description ?? ""}
              placeholder="Describe en qué consiste el servicio…"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="image_url">URL de imagen</Label>
            <Input
              id="image_url"
              name="image_url"
              type="url"
              placeholder="https://…"
              defaultValue={initial?.image_url ?? ""}
            />
            {state.errors?.image_url?.[0] && (
              <p className="text-sm text-destructive">
                {state.errors.image_url[0]}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              La base actual no tiene un bucket de Storage. Por ahora se admite
              una URL pública de imagen.
            </p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Precio y duración</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Tipo de precio *</Label>
            <Select
              name="pricing_type"
              defaultValue={initial?.pricing_type ?? "fixed"}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">Precio fijo</SelectItem>
                <SelectItem value="variable">
                  Precio variable / personalizado
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="base_price">Precio base (S/)</Label>
            <Input
              id="base_price"
              name="base_price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={initial?.base_price ?? ""}
              placeholder="Dejar vacío si no aplica"
            />
            {state.errors?.base_price?.[0] && (
              <p className="text-sm text-destructive">
                {state.errors.base_price[0]}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Obligatorio para precio fijo. En precio variable funciona como
              precio referencial “desde”.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration_minutes">
              Duración estimada (minutos) *
            </Label>
            <Input
              id="duration_minutes"
              name="duration_minutes"
              type="number"
              min="5"
              max="1440"
              step="5"
              required
              defaultValue={initial ? (initial.duration_minutes ?? "") : 60}
            />
            {state.errors?.duration_minutes?.[0] && (
              <p className="text-sm text-destructive">
                {state.errors.duration_minutes[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="buffer_minutes">Tiempo adicional (minutos)</Label>
            <Input
              id="buffer_minutes"
              name="buffer_minutes"
              type="number"
              min="0"
              max="240"
              step="5"
              defaultValue={initial?.buffer_minutes ?? 0}
            />
          </div>
          <label className="flex items-start gap-3 rounded-lg border p-3 md:col-span-2">
            <Checkbox
              name="requires_consultation"
              value="on"
              defaultChecked={initial?.requires_consultation ?? false}
            />
            <span className="space-y-1">
              <span className="block text-sm font-medium">
                Requiere evaluación previa
              </span>
              <span className="block text-xs text-muted-foreground">
                Indica que el servicio necesita una consulta antes de confirmar
                su alcance o precio.
              </span>
            </span>
          </label>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Especialistas habilitados</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {options.specialists.map((specialist) => (
            <label
              key={specialist.id}
              className="flex items-center gap-2 rounded-lg border p-3 text-sm"
            >
              <Checkbox
                name="specialist_ids"
                value={specialist.id}
                defaultChecked={initial?.specialistIds.includes(specialist.id)}
              />
              <span>
                {specialist.first_name} {specialist.last_name}
              </span>
            </label>
          ))}
          {!options.specialists.length && (
            <p className="text-sm text-muted-foreground">
              No hay especialistas activos registrados.
            </p>
          )}
        </CardContent>
      </Card>
      {state.message && (
        <p
          role="status"
          className={
            state.success
              ? "text-sm text-green-700"
              : "text-sm text-destructive"
          }
        >
          {state.message}
        </p>
      )}
      <div className="flex items-center justify-end">
        <Button disabled={pending}>
          {pending ? "Guardando…" : "Guardar servicio"}
        </Button>
      </div>
    </form>
  );
}
