import Link from "next/link";

import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { SpecialistsTable } from "@/modules/specialists/components/specialists-table";
import { getSpecialists } from "@/modules/specialists/services/specialists.service";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

export default async function SpecialistsPage() {
  await requirePermission("specialists.view");

  const rows = await getSpecialists();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-ink-heading sm:text-3xl">
            Gestión de especialistas
          </h1>
          <p className="text-sm text-ink-body">
            Personal, especialidades, servicios y disponibilidad.
          </p>
        </div>
        
        <Link
          href="/workspace/specialists/new"
          className={cn(buttonVariants(), "w-fit")}
        >
          <Plus className="mr-2 size-4" />
          Nuevo especialista
        </Link>
      </div>
      <SpecialistsTable initial={rows} />
    </div>
  );
}
