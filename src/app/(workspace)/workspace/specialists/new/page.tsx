import { SpecialistForm } from "@/modules/specialists/components/specialist-form";
import { getSpecialistOptions } from "@/modules/specialists/services/specialists.service";

import { requirePermission } from "@/modules/identity/services/route-protection.service";
export default async function NewSpecialistPage() {
  await requirePermission("specialists.manage");

  const options = await getSpecialistOptions();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-heading">
          Registrar especialista
        </h1>
        <p className="text-sm text-ink-body">
          Registra sus datos, modalidad, especialidades y servicios.
        </p>
      </div>

      <SpecialistForm options={options} />
    </div>
  );
}
