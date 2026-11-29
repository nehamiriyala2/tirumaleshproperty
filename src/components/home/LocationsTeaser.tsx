import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { LocationDTO, VentureCardDTO } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

export const venturesIn = (loc: LocationDTO, ventures: VentureCardDTO[]) =>
  ventures.filter((v) => v.location && v.location.trim().toLowerCase() === loc.name.trim().toLowerCase());

export default async function LocationsTeaser({ locations, ventures }: { locations: LocationDTO[]; ventures: VentureCardDTO[] }) {
  if (!locations.length) return null;
  const { t } = await getT();
  // Locations with ventures first.
  const list = [...locations].sort((a, b) => venturesIn(b, ventures).length - venturesIn(a, ventures).length).slice(0, 6);

  return (
    <section className="bg-paper py-20 sm:py-24">
      <div className="container-x">
        <SectionHeading eyebrow={t("home.locations.eyebrow")} title={t("home.locations.title")}>
          {t("home.locations.text")}
        </SectionHeading>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((l, i) => {
            const count = venturesIn(l, ventures).length;
            return (
              <Reveal as="li" key={l.id} delay={(i % 3) * 80}>
                <Link
                  href={`/locations?l=${l.slug}`}
                  className="group flex h-full gap-4 rounded-3xl border border-line bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-gold-500"
                >
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-navy-950">
                    {l.image ? (
                      <Image src={l.image.src} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <MapPin className="absolute inset-0 m-auto size-8 text-gold-400" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 py-1">
                    <span className="flex items-center gap-2 font-display text-xl font-semibold text-navy-950">
                      {l.name}
                      {count > 0 && <span className="rounded-full bg-gold-500 px-2 py-0.5 font-sans text-xs font-bold text-navy-950">{count}</span>}
                    </span>
                    {(l.distance || l.description) && <span className="mt-1 line-clamp-2 block text-sm text-muted">{l.distance || l.description}</span>}
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/locations" className="btn-outline px-6 py-3">
            {t("nav.locations")} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
