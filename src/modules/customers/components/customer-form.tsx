"use client";

import { useActionState, useState } from "react";
import { Loader2, UserPlus } from "lucide-react";

import { createCustomerAction } from "../actions/create-customer.action";
import { initialCustomerActionState } from "../types/customer-action.types";
import { documentTypes } from "../schemas/customer.schema";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { cn } from "@/lib/utils";
import Link from "next/link";

export function CustomerForm() {
  const [state, formAction, isPending] = useActionState(
    createCustomerAction,
    initialCustomerActionState,
  );

  const [documentType, setDocumentType] = useState("");

  const getError = (field: string) => state.errors?.[field]?.[0];
  const hasDocError = Boolean(
    getError("document_type") || getError("document_number"),
  );

  return (
    <Card>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="first_name">Nombres *</Label>
              <Input
                id="first_name"
                name="first_name"
                placeholder="Ingresa los nombres"
                required
              />
              {getError("first_name") && (
                <p className="text-sm text-danger-600">
                  {getError("first_name")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Apellidos *</Label>
              <Input
                id="last_name"
                name="last_name"
                placeholder="Ingresa los apellidos"
                required
              />
              {getError("last_name") && (
                <p className="text-sm text-danger-600">
                  {getError("last_name")}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="document_number">Documento de identidad</Label>

              <div
                className={cn(
                  "flex h-12 w-full items-stretch overflow-hidden rounded-xl border bg-surface-card shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-100",
                  hasDocError
                    ? "border-danger-500 focus-within:border-danger-500 focus-within:ring-danger-100"
                    : "border-line-base hover:border-line-accent",
                )}
              >
                <Select
                  name="document_type"
                  value={documentType}
                  onValueChange={(value) => setDocumentType(value ?? "")}
                >
                  <SelectTrigger
                    id="document_type"
                    aria-label="Tipo de documento"
                    className="h-full! w-28 shrink-0 rounded-none border-0 border-r border-line-base bg-surface-base/70 px-3 text-xs font-medium shadow-none ring-0 hover:bg-surface-accent/70 focus-visible:ring-0 sm:w-32"
                  >
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>

                  <SelectContent>
                    {documentTypes.map((document) => (
                      <SelectItem key={document.value} value={document.value}>
                        {document.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <input
                  id="document_number"
                  name="document_number"
                  placeholder={
                    documentType ? "Número de documento" : "Selecciona un tipo"
                  }
                  maxLength={30}
                  disabled={!documentType}
                  className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm text-ink-heading placeholder:text-ink-label outline-none disabled:cursor-not-allowed disabled:bg-surface-base/50 disabled:text-ink-label"
                />
              </div>

              {getError("document_type") && (
                <p className="text-sm text-danger-600">
                  {getError("document_type")}
                </p>
              )}
              {getError("document_number") && (
                <p className="text-sm text-danger-600">
                  {getError("document_number")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="birth_date">Fecha de nacimiento</Label>
              <Input id="birth_date" name="birth_date" type="date" />
              {getError("birth_date") && (
                <p className="text-sm text-danger-600">
                  {getError("birth_date")}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Ej. 987654321"
                maxLength={30}
              />
              {getError("phone") && (
                <p className="text-sm text-danger-600">{getError("phone")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="cliente@correo.com"
              />
              {getError("email") && (
                <p className="text-sm text-danger-600">{getError("email")}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observaciones</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Información adicional del cliente..."
              rows={4}
              className="h-24"
            />
            {getError("notes") && (
              <p className="text-sm text-danger-600">{getError("notes")}</p>
            )}
          </div>

          {state.message && (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "rounded-xl border px-4 py-3 text-sm font-medium",
                state.success
                  ? "border-success-400 bg-success-50 text-success-600"
                  : "border-danger-400 bg-danger-50 text-danger-600",
              )}
            >
              {state.message}
            </div>
          )}

          <div className="flex gap-2 items-center justify-end">
            <Link
              href="/workspace/customers"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "w-fit shrink-0",
              )}
            >
              Cancelar
            </Link>

            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Registrar cliente
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
