"use client";

import { useActionState, useMemo, useState } from "react";
import { CheckCircle2, Mail, Phone, Search, UserRound, X } from "lucide-react";

import { linkCustomerAccountAction } from "../actions/link-customer-account.action";
import {
  initialCustomerAccountActionState,
  type CustomerAccountLinkData,
} from "../types/customer-account.types";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface CustomerAccountLinkProps {
  data: CustomerAccountLinkData;
}

export function CustomerAccountLink({ data }: CustomerAccountLinkProps) {
  const [state, formAction, isPending] = useActionState(
    linkCustomerAccountAction,
    initialCustomerAccountActionState,
  );

  const [search, setSearch] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState("");

  const selectedAccount = data.availableAccounts.find(
    (account) => account.id === selectedAccountId,
  );

  const filteredAccounts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return [];
    }

    return data.availableAccounts.filter((account) => {
      const searchableText = [
        account.firstName,
        account.lastName,
        account.email,
        account.phone ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [data.availableAccounts, search]);

  if (data.linkedAccount) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Cuenta vinculada</CardTitle>
              <CardDescription>
                Este cliente ya tiene una cuenta asociada al portal.
              </CardDescription>
            </div>

            <Badge className="border-success-400 bg-success-50 text-success-600">
              <CheckCircle2 className="mr-1 size-3" />
              Vinculada
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex items-start gap-3 rounded-xl border border-line-base bg-surface-accent p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-100">
              <UserRound className="size-5 text-primary-600" />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-semibold text-ink-heading">
                {data.linkedAccount.firstName} {data.linkedAccount.lastName}
              </p>

              <div className="flex items-center gap-2 text-sm text-ink-body">
                <Mail className="size-4 shrink-0" />
                <span className="break-all">{data.linkedAccount.email}</span>
              </div>

              {data.linkedAccount.phone && (
                <div className="flex items-center gap-2 text-sm text-ink-body">
                  <Phone className="size-4 shrink-0" />
                  <span>{data.linkedAccount.phone}</span>
                </div>
              )}

              <p className="text-xs text-ink-label">
                {data.linkedAccount.emailConfirmedAt
                  ? "Correo electrónico confirmado"
                  : "Correo electrónico pendiente de confirmación"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vincular cuenta de usuario</CardTitle>
        <CardDescription>
          Busca una cuenta registrada para asociarla con este cliente.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {state.message && (
          <Alert variant={state.success ? "default" : "destructive"}>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <label
            htmlFor="account-search"
            className="text-sm font-medium text-ink-heading"
          >
            Buscar cuenta
          </label>

          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-label" />

            <Input
              id="account-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSelectedAccountId("");
              }}
              placeholder="Buscar por nombre, correo o teléfono..."
              className="px-9!"
              autoComplete="off"
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedAccountId("");
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-label hover:text-ink-heading"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <p className="text-xs text-ink-label">
            Solo se muestran cuentas activas con el rol Cliente que todavía no
            están vinculadas a otro registro.
          </p>
        </div>

        {search.trim() && !selectedAccount && (
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {filteredAccounts.length > 0 ? (
              filteredAccounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => setSelectedAccountId(account.id)}
                  className="flex w-full items-start gap-3 rounded-xl border border-line-base p-3 text-left transition-colors hover:border-primary-500 hover:bg-surface-accent"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-100">
                    <UserRound className="size-4 text-primary-600" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-semibold text-ink-heading">
                      {account.firstName} {account.lastName}
                    </p>

                    <p className="flex items-center gap-2 text-xs text-ink-body">
                      <Mail className="size-3 shrink-0" />
                      <span className="truncate">{account.email}</span>
                    </p>

                    {account.phone && (
                      <p className="flex items-center gap-2 text-xs text-ink-label">
                        <Phone className="size-3 shrink-0" />
                        {account.phone}
                      </p>
                    )}
                  </div>

                  <span className="shrink-0 text-xs font-medium text-primary-600">
                    Seleccionar
                  </span>
                </button>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-line-base p-6 text-center">
                <UserRound className="mx-auto mb-2 size-7 text-ink-label" />
                <p className="text-sm font-medium text-ink-heading">
                  No se encontraron cuentas
                </p>
                <p className="mt-1 text-xs text-ink-label">
                  Prueba con otro nombre, correo o teléfono.
                </p>
              </div>
            )}
          </div>
        )}

        {selectedAccount && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink-heading">
                Cuenta seleccionada
              </p>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSelectedAccountId("")}
              >
                Cambiar
              </Button>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-primary-500 bg-primary-100/40 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-100">
                <UserRound className="size-5 text-primary-600" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold text-ink-heading">
                  {selectedAccount.firstName} {selectedAccount.lastName}
                </p>
                <p className="break-all text-sm text-ink-body">
                  {selectedAccount.email}
                </p>
                {selectedAccount.phone && (
                  <p className="text-xs text-ink-label">
                    {selectedAccount.phone}
                  </p>
                )}
                <p className="text-xs text-ink-label">
                  {selectedAccount.emailConfirmedAt
                    ? "Correo confirmado"
                    : "Correo pendiente de confirmación"}
                </p>
              </div>
            </div>

            <form action={formAction} className="space-y-3">
              <input
                type="hidden"
                name="customer_id"
                value={data.customer.id}
              />

              <input
                type="hidden"
                name="profile_id"
                value={selectedAccount.id}
              />

              <Alert>
                <AlertDescription>
                  Verifica la identidad del cliente antes de confirmar la
                  vinculación. Esta operación asociará la cuenta seleccionada
                  con el registro de cliente.
                </AlertDescription>
              </Alert>

              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Vinculando cuenta..." : "Confirmar vinculación"}
              </Button>
            </form>
          </div>
        )}

        {!search.trim() && !selectedAccount && (
          <div className="rounded-xl border border-dashed border-line-base p-6 text-center">
            <Search className="mx-auto mb-2 size-7 text-ink-label" />
            <p className="text-sm font-medium text-ink-heading">
              Busca una cuenta de usuario
            </p>
            <p className="mt-1 text-xs text-ink-label">
              Escribe al menos parte del nombre, correo o teléfono.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
