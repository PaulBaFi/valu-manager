import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import { ServiceForm } from "@/modules/services/components/service-form";
import {
  getServiceDetail,
  getServiceFormOptions,
} from "@/modules/services/services/services.service";

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  await requirePermission("services.manage");

  const { serviceId } = await params;
  const [detail, options] = await Promise.all([
    getServiceDetail(serviceId),
    getServiceFormOptions(),
  ]);

  if (!detail) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href="/workspace/services"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "mb-3 -ml-2",
          )}
        >
          <ArrowLeft className="mr-2 size-4" />
          Volver a servicios
        </Link>

        <h1 className="text-2xl font-bold text-ink-heading">Editar servicio</h1>
        <p className="text-sm text-ink-body">
          Actualiza los datos del catálogo sin alterar el historial de citas.
        </p>
      </div>

      <ServiceForm
        options={options}
        initial={{ ...detail.service, specialistIds: detail.specialistIds }}
      />
    </div>
  );
}
