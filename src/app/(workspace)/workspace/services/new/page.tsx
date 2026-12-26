import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import { ServiceForm } from "@/modules/services/components/service-form";
import { getServiceFormOptions } from "@/modules/services/services/services.service";

export default async function NewServicePage() {
  await requirePermission("services.manage");
  const options = await getServiceFormOptions();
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
        <h1 className="text-2xl font-bold text-ink-heading">
          Registrar servicio
        </h1>

        <p className="text-sm text-ink-body">
          Completa los datos comerciales y operativos del servicio.
        </p>
      </div>
      
      <ServiceForm options={options} />
    </div>
  );
}
