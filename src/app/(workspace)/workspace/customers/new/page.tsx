import { CustomerForm } from "@/modules/customers/components/customer-form";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

export default async function NewCustomerPage() {
  await requirePermission("customers.manage");

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
          Registrar cliente
        </h1>

        <p className="text-sm text-ink-body">
          Registra la información personal y de contacto del cliente.
        </p>
      </div>

      <CustomerForm />
    </div>
  );
}
