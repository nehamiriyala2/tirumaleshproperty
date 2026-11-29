import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocations, getPublishedVentures, getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import LocationsBrowser from "@/components/locations/LocationsBrowser";
import { venturesIn } from "@/components/home/LocationsTeaser";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Where our ventures are — Renigunta, R. Mallavaram, Srikalahasti, the IIT Tirupati corridor and more — and how they connect to Tirupati.",
  alternates: { canonical: "/locations" },
  openGraph: { url: "/locations" },
};

export default async function LocationsPage() {
  const [settings, locations, ventures, { t }] = await Promise.all([getSettings(), getLocations(), getPublishedVentures(), getT()]);
  const withVentures = locations.map((l) => ({ ...l, ventures: venturesIn(l, ventures).map((v) => ({ slug: v.slug, name: v.name })) }));
  return (
    <>
      <PageHero eyebrow={t("nav.locations")} title={t("locations.title")} crumbs={[{ label: t("nav.home"), href: "/" }, { label: t("nav.locations") }]}>
        {t("locations.subtitle")}
      </PageHero>
      <section className="bg-paper py-14 sm:py-20">
        <div className="container-x">
          <Suspense>
            <LocationsBrowser locations={withVentures} />
          </Suspense>
        </div>
      </section>
      <CtaBand settings={settings} />
    </>
  );
}
