"use client";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { saveSpecialistAction } from "../actions/specialist.action";
import {
  initialSpecialistFormState,
  type SpecialistOptions,
} from "../types/specialist.types";

export function SpecialistForm({
  options,
  initial,
}: {
  options: SpecialistOptions;
  initial?: {
    id: string;
    first_name: string;
    last_name: string;
    phone: string | null;
    email: string | null;
    employment_type: string;
    bio: string | null;
    specialtyIds: string[];
    serviceIds: string[];
  };
}) {
  const [state, action, pending] = useActionState(
    saveSpecialistAction,
    initialSpecialistFormState,
  );
  const router = useRouter();
  useEffect(() => {
    if (state.success && state.specialistId)
      router.push(`/workspace/specialists/${state.specialistId}`);
  }, [state.success, state.specialistId, router]);
  return (
    <form action={action} className="space-y-5">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <Card>
        <CardHeader>
          <CardTitle>Datos del especialista</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nombres *</Label>
            <Input
              name="first_name"
              defaultValue={initial?.first_name}
              required
            />
            {state.errors?.first_name?.[0] && (
              <p className="text-sm text-destructive">
                {state.errors.first_name[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Apellidos *</Label>
            <Input
              name="last_name"
              defaultValue={initial?.last_name}
              required
            />
            {state.errors?.last_name?.[0] && (
              <p className="text-sm text-destructive">
                {state.errors.last_name[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Teléfono</Label>
            <Input
              name="phone"
              type="tel"
              defaultValue={initial?.phone ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label>Correo</Label>
            <Input
              name="email"
              type="email"
              defaultValue={initial?.email ?? ""}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Modalidad *</Label>
            <Select
              name="employment_type"
              defaultValue={initial?.employment_type ?? "employee"}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona modalidad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">Trabajador</SelectItem>
                <SelectItem value="independent">Independiente</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Perfil profesional</Label>
            <Textarea name="bio" rows={3} defaultValue={initial?.bio ?? ""} />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Especialidades</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {options.specialties.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="specialty_ids"
                value={s.id}
                defaultChecked={initial?.specialtyIds.includes(s.id)}
              />
              {s.name}
            </label>
          ))}
          {!options.specialties.length && (
            <p className="text-sm text-muted-foreground">
              No hay especialidades activas.
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Servicios habilitados</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {options.services.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-sm">
              <Checkbox
                name="service_ids"
                value={s.id}
                defaultChecked={initial?.serviceIds.includes(s.id)}
              />
              {s.name}
            </label>
          ))}
          {!options.services.length && (
            <p className="text-sm text-muted-foreground">
              No hay servicios activos.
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
      <div className="flex justify-end">
        <Button disabled={pending}>
          {pending ? "Guardando…" : "Guardar especialista"}
        </Button>
      </div>
    </form>
  );
}
