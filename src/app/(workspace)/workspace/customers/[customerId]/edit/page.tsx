import { notFound } from "next/navigation";

import { EditCustomerForm } from "@/modules/customers/components/edit-customer-form";
import { getCustomerForEdit } from "@/modules/customers/services/get-customer-for-edit.service";

interface EditCustomerPageProps {
  params: Promise<{
    customerId: string;
  }>;
}

export default async function EditCustomerPage({
  params,
}: EditCustomerPageProps) {
  const { customerId } = await params;

  const customer = await getCustomerForEdit(customerId);

  if (!customer) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">
          Editar cliente
        </h1>

        <p className="text-sm text-ink-body">
          Modifica la información de {customer.first_name} {customer.last_name}.
        </p>
      </div>

      <EditCustomerForm customer={customer} />
    </div>
  );
}
