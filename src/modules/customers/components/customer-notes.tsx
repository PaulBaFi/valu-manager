"use client";

import { useActionState } from "react";
import { FileText, Loader2, MessageSquarePlus } from "lucide-react";

import { createCustomerNoteAction } from "../actions/create-customer-note.action";
import {
  initialCustomerNoteActionState,
  type CustomerNoteItem,
} from "../types/customer-note.types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CustomerNotesProps {
  customerId: string;
  notes: CustomerNoteItem[];
}

function formatDateTime(value: string | null) {
  if (!value) return "Fecha no disponible";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

export function CustomerNotes({ customerId, notes }: CustomerNotesProps) {
  const [state, formAction, isPending] = useActionState(
    createCustomerNoteAction,
    initialCustomerNoteActionState,
  );

  const noteError = state.errors?.note?.[0];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquarePlus className="size-5 text-primary-600" />
            Registrar observación
          </CardTitle>

          <p className="text-sm text-ink-body">
            Registra información administrativa relevante del cliente.
          </p>
        </CardHeader>

        <CardContent>
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="customer_id" value={customerId} />

            <div className="space-y-2">
              <Label htmlFor="note">Observación *</Label>

              <Textarea
                id="note"
                name="note"
                placeholder="Escribe la observación administrativa..."
                rows={4}
                maxLength={2000}
                required
                aria-invalid={Boolean(noteError)}
                className="min-h-28"
              />

              {noteError && (
                <p className="text-sm text-danger-600">{noteError}</p>
              )}
            </div>

            {state.message && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                  state.success
                    ? "border-success-400 bg-success-50 text-success-600"
                    : "border-danger-400 bg-danger-50 text-danger-600"
                }`}
              >
                {state.message}
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Registrando...
                  </>
                ) : (
                  <>
                    <MessageSquarePlus className="mr-2 size-4" />
                    Registrar observación
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="gap-0 overflow-hidden">
        <CardHeader className="border-b border-line-base">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="size-5 text-primary-600" />
            Observaciones registradas
          </CardTitle>

          <p className="text-xs text-ink-body">
            {notes.length > 0
              ? `${notes.length} observaciones registradas.`
              : "Todavía no existen observaciones administrativas."}
          </p>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          {notes.length > 0 ? (
            <div className="space-y-4">
              {notes.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-line-base bg-surface-card p-4"
                >
                  <p className="whitespace-pre-wrap text-sm leading-6 text-ink-heading">
                    {item.note}
                  </p>

                  <div className="mt-3 flex flex-col gap-1 border-t border-line-base pt-3 text-xs text-ink-label sm:flex-row sm:items-center sm:justify-between">
                    <span>Registrado por: {item.author_name}</span>
                    <time>{formatDateTime(item.created_at)}</time>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-center">
              <FileText className="size-9 text-ink-label" />

              <p className="font-semibold text-ink-heading">
                Sin observaciones
              </p>

              <p className="max-w-sm text-sm text-ink-body">
                Las observaciones administrativas registradas aparecerán aquí.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
