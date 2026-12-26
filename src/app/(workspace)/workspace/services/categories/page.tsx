import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import { getCategories } from "@/modules/services/services/services.service";
import { CategoriesManager } from "@/modules/services/components/categories-manager";

export default async function ServiceCategoriesPage() {

  await requirePermission("services.manage");
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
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
          Categorías de servicios
        </h1>
        <p className="text-sm text-ink-body">
          Organiza el catálogo por áreas de atención.
        </p>
      </div>

      <CategoriesManager initial={categories} />
    </div>
  );
}
