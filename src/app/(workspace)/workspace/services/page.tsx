import Link from "next/link";
import { Plus, Tags } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import {
  getCategories,
  getServices,
} from "@/modules/services/services/services.service";
import { ServicesTable } from "@/modules/services/components/services-table";

export default async function ServicesPage() {
  await requirePermission("services.view");

  const [services, categories] = await Promise.all([
    getServices(),
    getCategories(),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-ink-heading sm:text-3xl">
            Servicios y catálogo
          </h1>
          <p className="text-sm text-ink-body">
            Administra los servicios, tarifas, duración y especialistas
            habilitados.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/workspace/services/categories"
            className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          >
            <Tags className="mr-2 size-4" />
            Categorías
          </Link>
          <Link
            href="/workspace/services/new"
            className={cn(buttonVariants(), "w-fit")}
          >
            <Plus className="mr-2 size-4" />
            Nuevo servicio
          </Link>
        </div>
      </div>

      <ServicesTable
        initial={services}
        categories={categories.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
