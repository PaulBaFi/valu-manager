"use client";

import { useMemo, useState } from "react";
import { Banknote, CalendarDays, CreditCard, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { CustomerPaymentsResult } from "../services/customer-payments.service";

interface CustomerPaymentsProps {
  payments: CustomerPaymentsResult["payments"];
  balances: CustomerPaymentsResult["balances"];
}

type PaymentStatusFilter =
  | "all"
  | "pending"
  | "verified"
  | "rejected"
  | "refunded"
  | "partially_refunded"
  | "cancelled";

const paymentStatusLabels: Record<string, string> = {
  pending: "Pendiente",
  verified: "Verificado",
  rejected: "Rechazado",
  refunded: "Reembolsado",
  partially_refunded: "Reembolso parcial",
  cancelled: "Cancelado",
};

const paymentStatusStyles: Record<string, string> = {
  pending: "border-alert-400 bg-alert-50 text-alert-600",
  verified: "border-success-400 bg-success-50 text-success-600",
  rejected: "border-danger-400 bg-danger-50 text-danger-600",
  refunded: "border-info-400 bg-info-50 text-info-600",
  partially_refunded: "border-info-400 bg-info-50 text-info-600",
  cancelled: "border-line-base bg-surface-accent text-ink-body",
};

function formatCurrency(value: number | null) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value ?? 0);
}

function formatDate(value: string | null) {
  if (!value) return "Fecha no registrada";

  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeZone: "America/Lima",
  }).format(new Date(value));
}

function getPaymentStatusLabel(status: string | null) {
  if (!status) return "Sin estado";

  return paymentStatusLabels[status] ?? status;
}

function PaymentCard({
  payment,
}: {
  payment: CustomerPaymentsResult["payments"][number];
}) {
  const status = payment.status ?? "";

  return (
    <Card className="gap-0 overflow-hidden">
      <CardHeader className="flex flex-col gap-3 border-b border-line-base sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base">
            Pago{" "}
            {payment.payment_number ??
              (payment.id ? `#${payment.id.slice(0, 8)}` : "—")}
          </CardTitle>

          <p className="flex items-center gap-2 text-sm text-ink-body">
            <CalendarDays className="size-4 shrink-0 text-ink-label" />
            {formatDate(payment.paid_at)}
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            paymentStatusStyles[status] ??
            "w-fit border-line-base bg-surface-accent text-ink-body"
          }
        >
          {getPaymentStatusLabel(payment.status)}
        </Badge>
      </CardHeader>

      <CardContent className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
        <div>
          <p className="text-xs text-ink-label">Importe</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-ink-heading">
            {formatCurrency(payment.amount)}
          </p>
        </div>

        <div>
          <p className="text-xs text-ink-label">Método de pago</p>
          <p className="mt-1 font-medium text-ink-heading">
            {payment.payment_method || "No especificado"}
          </p>
        </div>

        <div>
          <p className="text-xs text-ink-label">Verificado el</p>
          <p className="mt-1 font-medium text-ink-heading">
            {formatDate(payment.verified_at)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function BalanceCard({
  balance,
}: {
  balance: CustomerPaymentsResult["balances"][number];
}) {
  const amount = balance.balance ?? 0;
  const isPaid = amount <= 0;

  return (
    <Card className="gap-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">
          Cita #{balance.appointment_number ?? "—"}
        </CardTitle>

        <Badge
          variant="outline"
          className={
            isPaid
              ? "border-success-400 bg-success-50 text-success-600"
              : "border-alert-400 bg-alert-50 text-alert-600"
          }
        >
          {isPaid ? "Pagado" : "Saldo pendiente"}
        </Badge>
      </CardHeader>

      <CardContent className="grid grid-cols-3 gap-3">
        <div>
          <p className="text-xs text-ink-label">Total</p>
          <p className="mt-1 text-sm font-semibold text-ink-heading">
            {formatCurrency(balance.total)}
          </p>
        </div>

        <div>
          <p className="text-xs text-ink-label">Pagado</p>
          <p className="mt-1 text-sm font-semibold text-success-600">
            {formatCurrency(balance.paid)}
          </p>
        </div>

        <div>
          <p className="text-xs text-ink-label">Pendiente</p>
          <p
            className={`mt-1 text-sm font-semibold ${
              isPaid ? "text-success-600" : "text-alert-600"
            }`}
          >
            {formatCurrency(balance.balance)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function CustomerPayments({
  payments,
  balances,
}: CustomerPaymentsProps) {
  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>("all");

  const filteredPayments = useMemo(() => {
    if (statusFilter === "all") return payments;

    return payments.filter((payment) => payment.status === statusFilter);
  }, [payments, statusFilter]);

  const totalPending = balances.reduce(
    (total, balance) => total + (balance.balance ?? 0),
    0,
  );

  const totalAppointmentValue = balances.reduce(
    (total, balance) => total + (balance.total ?? 0),
    0,
  );

  const totalAllocatedPayments = balances.reduce(
    (total, balance) => total + (balance.paid ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="gap-2">
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <Wallet className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">Total de citas</p>
              <p className="text-xl font-bold tabular-nums text-ink-heading">
                {formatCurrency(totalAppointmentValue)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-2">
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-success-50 text-success-600">
              <Banknote className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">Pagado en citas</p>
              <p className="text-xl font-bold tabular-nums text-ink-heading">
                {formatCurrency(totalAllocatedPayments)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-2">
          <CardContent className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-alert-50 text-alert-600">
              <CreditCard className="size-5" />
            </div>

            <div>
              <p className="text-xs text-ink-label">Saldo pendiente</p>
              <p className="text-xl font-bold tabular-nums text-ink-heading">
                {formatCurrency(totalPending)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink-heading">
              Saldos por cita
            </h2>
            <p className="text-sm text-ink-body">
              Consulta los importes pagados y pendientes de cada cita.
            </p>
          </div>
        </div>

        {balances.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {balances.map((balance) => (
              <BalanceCard key={balance.appointment_id} balance={balance} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-36 flex-col items-center justify-center gap-2 text-center">
              <Wallet className="size-8 text-ink-label" />
              <p className="font-semibold text-ink-heading">
                Sin saldos registrados
              </p>
              <p className="text-sm text-ink-body">
                Cuando existan citas con importes registrados, aparecerán aquí.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-3">
        <Card className="gap-3">
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-ink-heading">
                Historial de pagos
              </h2>
              <p className="text-xs text-ink-body">
                {filteredPayments.length} de {payments.length} pagos
              </p>
            </div>

            <Select
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as PaymentStatusFilter)
              }
            >
              <SelectTrigger className="w-full sm:w-60">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="verified">Verificado</SelectItem>
                <SelectItem value="rejected">Rechazado</SelectItem>
                <SelectItem value="refunded">Reembolsado</SelectItem>
                <SelectItem value="partially_refunded">
                  Reembolso parcial
                </SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {filteredPayments.length > 0 ? (
          <div className="grid gap-4">
            {filteredPayments.map((payment, index) => (
              <PaymentCard
                key={payment.id ?? payment.payment_number ?? `payment-${index}`}
                payment={payment}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-36 flex-col items-center justify-center gap-2 text-center">
              <CreditCard className="size-8 text-ink-label" />
              <p className="font-semibold text-ink-heading">
                No hay pagos para mostrar
              </p>
              <p className="text-sm text-ink-body">
                No se encontraron pagos con el filtro seleccionado.
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
