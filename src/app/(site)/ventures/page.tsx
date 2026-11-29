import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublishedVentures, getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import VenturesBrowser from "@/components/ventures/VenturesBrowser";

export const metadata: Metadata = {
  title: "Our Ventures",
  description: "Residential open plot ventures around Tirupati, Renigunta, R. Mallavaram and Srikalahasti — prices, layouts and plot availability.",
  alternates: { canonical: "/ventures" },
  openGraph: { url: "/ventures" },
};

export default async function VenturesPage() {
  const [settings, ventures, { t }] = await Promise.all([getSettings(), getPublishedVentures(), getT()]);
  return (
    <>
      <PageHero eyebrow={t("nav.ventures")} title={t("ventures.title")} crumbs={[{ label: t("nav.home"), href: "/" }, { label: t("nav.ventures") }]}>
        {t("ventures.subtitle")}
      </PageHero>
      <section className="bg-ivory py-14 sm:py-20">
        <div className="container-x">
          <Suspense>
            <VenturesBrowser ventures={ventures} whatsapp={settings.whatsapp} companyName={settings.companyName} />
          </Suspense>
        </div>
      </section>
      <CtaBand settings={settings} />
    </>
  );
}
