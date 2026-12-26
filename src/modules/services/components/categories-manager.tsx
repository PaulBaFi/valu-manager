"use client";

import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import {
  saveCategoryAction,
  toggleCategoryAction,
} from "../actions/service.action";
import { initialCategoryFormState } from "../types/service.types";

type CategoryRow = {
  id: string;
  name: string;
  description: string | null;
  sort_order: number | null;
  is_active: boolean | null;
};

export function CategoriesManager({ initial }: { initial: CategoryRow[] }) {
  const [rows, setRows] = useState(initial);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [state, action, pending] = useActionState(
    saveCategoryAction,
    initialCategoryFormState,
  );

  const [togglePending, startTransition] = useTransition();

  function toggle(row: CategoryRow) {
    startTransition(async () => {
      await toggleCategoryAction(row.id, !row.is_active);
      setRows((current) =>
        current.map((item) =>
          item.id === row.id ? { ...item, is_active: !item.is_active } : item,
        ),
      );
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>
            {editing ? "Editar categoría" : "Nueva categoría"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            key={editing?.id ?? "new-category"}
            action={action}
            className="space-y-4"
          >
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <div className="space-y-2">
              <Label htmlFor="category-name">Nombre *</Label>
              <Input
                id="category-name"
                name="name"
                required
                minLength={2}
                defaultValue={editing?.name ?? ""}
              />
              {state.errors?.name?.[0] && (
                <p className="text-sm text-destructive">
                  {state.errors.name[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-description">Descripción</Label>
              <Textarea
                id="category-description"
                name="description"
                rows={3}
                defaultValue={editing?.description ?? ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-order">Orden</Label>
              <Input
                id="category-order"
                name="sort_order"
                type="number"
                min="0"
                defaultValue={editing?.sort_order ?? 0}
              />
            </div>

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

            <div className="flex gap-2">
              <Button disabled={pending}>
                {pending ? "Guardando…" : "Guardar categoría"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancelar edición
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Categorías registradas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 border-b pb-3 last:border-0"
            >
              <div className="min-w-0">
                <p className="font-medium text-ink-heading">{row.name}</p>
                <p className="text-xs text-muted-foreground">
                  {row.description || "Sin descripción"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Badge variant={row.is_active ? "default" : "outline"}>
                  {row.is_active ? "Activa" : "Inactiva"}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing(row)}
                >
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={togglePending}
                  onClick={() => toggle(row)}
                >
                  {row.is_active ? "Desactivar" : "Activar"}
                </Button>
              </div>
            </div>
          ))}

          {!rows.length && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Aún no hay categorías.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
