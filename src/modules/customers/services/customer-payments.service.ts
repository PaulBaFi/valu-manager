import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import type { Database } from "@/types/database.types";

type CustomerPaymentRecord =
  Database["public"]["Views"]["vw_payment_ledger"]["Row"];

type CustomerBalanceRecord =
  Database["public"]["Views"]["vw_appointment_balances"]["Row"];

type CustomerPaymentProfile = Pick<
  Database["public"]["Tables"]["customers"]["Row"],
  "id" | "first_name" | "last_name" | "phone" | "email" | "is_active"
>;

export interface CustomerPaymentsResult {
  customer: CustomerPaymentProfile;
  payments: CustomerPaymentRecord[];
  balances: CustomerBalanceRecord[];
  totalPayments: number;
}

const PAYMENTS_LIMIT = 200;
const BALANCES_LIMIT = 200;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getCustomerPayments(
  customerId: string,
): Promise<CustomerPaymentsResult | null> {
  await requirePermission("payments.view");

  if (!UUID_REGEX.test(customerId)) {
    return null;
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id, first_name, last_name, phone, email, is_active")
    .eq("id", customerId)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo consultar el cliente.");
  }

  if (!customer) {
    return null;
  }

  const [paymentsResult, balancesResult] = await Promise.all([
    admin
      .from("vw_payment_ledger")
      .select(
        `
          id,
          payment_number,
          customer_id,
          appointment_id,
          sale_id,
          payment_method,
          amount,
          status,
          paid_at,
          verified_at,
          reference
        `,
        { count: "exact" },
      )
      .eq("customer_id", customerId)
      .order("paid_at", {
        ascending: false,
        nullsFirst: false,
      })
      .limit(PAYMENTS_LIMIT),

    admin
      .from("vw_appointment_balances")
      .select(
        `
          appointment_id,
          appointment_number,
          customer_id,
          total,
          paid,
          balance
        `,
      )
      .eq("customer_id", customerId)
      .order("appointment_number", { ascending: false })
      .limit(BALANCES_LIMIT),
  ]);

  if (paymentsResult.error) {
    throw new Error("No se pudieron consultar los pagos del cliente.");
  }

  if (balancesResult.error) {
    throw new Error("No se pudieron consultar los saldos del cliente.");
  }

  return {
    customer,
    payments: (paymentsResult.data ?? []) as CustomerPaymentRecord[],
    balances: (balancesResult.data ?? []) as CustomerBalanceRecord[],
    totalPayments: paymentsResult.count ?? 0,
  };
}
