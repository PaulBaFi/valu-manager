import Link from "next/link";
import { Repeat2 } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { getRecurrentCustomersCount } from "@/modules/customers/services/customer-recurrence.service";

export async function CustomersRecurrentSummary() {
  const total = await getRecurrentCustomersCount();

  return (
    <Link
      href="/workspace/customers/recurrent"
      className="block rounded-xl transition-colors hover:border-primary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
    >
      <Card className="h-full transition-colors hover:bg-surface-accent/50">
        <CardContent className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-success-50 text-success-600">
            <Repeat2 className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink-label">
              Clientes recurrentes
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums text-ink-heading">
              {total}
            </p>

            <p className="mt-1 text-xs text-primary-600">
              Ver clientes recurrentes
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
