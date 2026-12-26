import { notFound } from "next/navigation";

import { SpecialistForm } from "@/modules/specialists/components/specialist-form";
import {
  getSpecialistDetail,
  getSpecialistOptions,
} from "@/modules/specialists/services/specialists.service";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

export default async function EditSpecialistPage({
  params,
}: {
  params: Promise<{ specialistId: string }>;
}) {
  await requirePermission("specialists.manage");

  const { specialistId } = await params;

  const [detail, options] = await Promise.all([
    getSpecialistDetail(specialistId),
    getSpecialistOptions(),
  ]);

  if (!detail) notFound();

  const s = detail.specialist;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold text-ink-heading">
        Editar especialista
      </h1>

      <SpecialistForm
        options={options}
        initial={{
          id: s.id,
          first_name: s.first_name,
          last_name: s.last_name,
          phone: s.phone,
          email: s.email,
          employment_type: s.employment_type,
          bio: s.bio,
          specialtyIds: detail.specialtyIds.map((item) => item.specialty_id),
          serviceIds: detail.serviceIds.map((item) => item.service_id),
        }}
      />
    </div>
  );
}
