import type { Metadata } from "next";
import { Suspense } from "react";
import { getGallery, getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import GalleryBrowser from "@/components/gallery/GalleryBrowser";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Site photographs, layout plans and documents from our residential plot ventures around Tirupati.",
  alternates: { canonical: "/gallery" },
  openGraph: { url: "/gallery" },
};

export default async function GalleryPage() {
  const [settings, items, { t }] = await Promise.all([getSettings(), getGallery(), getT()]);
  return (
    <>
      <PageHero eyebrow={t("nav.gallery")} title={t("gallery.title")} crumbs={[{ label: t("nav.home"), href: "/" }, { label: t("nav.gallery") }]}>
        {t("gallery.subtitle")}
      </PageHero>
      <section className="bg-ivory py-14 sm:py-20">
        <div className="container-x">
          <Suspense>
            <GalleryBrowser items={items} />
          </Suspense>
        </div>
      </section>
      <CtaBand settings={settings} />
    </>
  );
}
