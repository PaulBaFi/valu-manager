import Image from "next/image";
import { getPublicCatalog } from "@/modules/services/services/services.service";

export const metadata = {
  title: "Servicios | VALÚ Centro Estético",
  description:
    "Conoce los servicios de belleza y cuidado personal de VALÚ Centro Estético.",
};

export default async function PublicServicesPage() {
  const catalog = await getPublicCatalog();
  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-3 text-center">
        <p className="text-sm font-semibold tracking-[0.2em] text-primary-600">
          VALÚ CENTRO ESTÉTICO
        </p>
        <h1 className="text-3xl font-bold text-ink-heading sm:text-4xl">
          Nuestros servicios
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-ink-body">
          Descubre nuestras opciones de belleza, estética y cuidado personal.
          Para conocer el precio final o coordinar una atención, comunícate con
          recepción.
        </p>
      </header>
      {catalog.map((category) => (
        <section key={category.id} className="space-y-5">
          <div className="border-b border-line-base pb-3">
            <h2 className="text-2xl font-semibold text-ink-heading">
              {category.name}
            </h2>
            {category.description && (
              <p className="mt-1 text-sm text-ink-body">
                {category.description}
              </p>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {category.services.map((service) => (
              <article
                key={service.id}
                className="overflow-hidden rounded-2xl border border-line-base bg-white shadow-sm"
              >
                {service.image_url ? (
                  <div className="relative h-48 bg-surface-accent">
                    <Image
                      src={service.image_url}
                      alt={service.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-32 items-center justify-center bg-surface-accent text-sm text-ink-label">
                    VALÚ
                  </div>
                )}
                <div className="space-y-2 p-5">
                  <h3 className="font-semibold text-ink-heading">
                    {service.name}
                  </h3>
                  <p className="line-clamp-3 min-h-12 text-sm text-ink-body">
                    {service.description ||
                      "Consulta los detalles de este servicio con recepción."}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-primary-100 px-3 py-1 font-medium text-primary-600">
                      {service.pricing_type === "fixed" &&
                      service.base_price !== null
                        ? `S/ ${Number(service.base_price).toFixed(2)}`
                        : service.base_price !== null
                          ? `Desde S/ ${Number(service.base_price).toFixed(2)}`
                          : "Precio a consultar"}
                    </span>
                    {service.duration_minutes && (
                      <span className="rounded-full bg-surface-accent px-3 py-1 text-ink-body">
                        {service.duration_minutes} min aprox.
                      </span>
                    )}
                    {service.requires_consultation && (
                      <span className="rounded-full bg-surface-accent px-3 py-1 text-ink-body">
                        Evaluación previa
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
      {!catalog.length && (
        <p className="rounded-xl border border-dashed border-line-accent p-10 text-center text-sm text-ink-body">
          El catálogo se está preparando. Comunícate con VALÚ para consultar los
          servicios disponibles.
        </p>
      )}
    </main>
  );
}
