import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getGallery, getHomeStats, getLocations, getPublishedVentures, getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import Hero from "@/components/home/Hero";
import About from "@/components/home/About";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import LocationsTeaser from "@/components/home/LocationsTeaser";
import CtaBand from "@/components/classic/CtaBand";
import SectionHeading from "@/components/SectionHeading";
import VentureCard from "@/components/ventures/VentureCard";
import GalleryGrid from "@/components/gallery/GalleryGrid";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [settings, ventures, locations, gallery, { t }] = await Promise.all([
    getSettings(),
    getPublishedVentures(),
    getLocations(),
    getGallery(),
    getT(),
  ]);
  const stats = await getHomeStats(settings, ventures, locations.length);
  const featured = ventures.slice(0, 3);
  // Prefer site photos in the teaser, then layouts.
  const teaser = [...gallery.filter((g) => g.type === "SITE_PHOTO"), ...gallery.filter((g) => g.type === "LAYOUT")].slice(0, 6);

  return (
    <>
      <Hero settings={settings} stats={stats} />

      <section className="bg-ivory py-20 sm:py-24" aria-labelledby="featured-title">
        <div className="container-x">
          <SectionHeading eyebrow={t("home.featured.eyebrow")} title={<span id="featured-title">{t("home.featured.title")}</span>}>
            {t("home.featured.text")}
          </SectionHeading>
          {featured.length ? (
            <ul className="mt-12 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {featured.map((v) => (
                <li key={v.id}>
                  <VentureCard venture={v} whatsapp={settings.whatsapp} companyName={settings.companyName} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-12 rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">{t("ventures.none")}</p>
          )}
          {ventures.length > featured.length && (
            <div className="mt-10 text-center">
              <Link href="/ventures" className="btn-navy px-6 py-3.5">
                {t("cta.viewAll")} ({ventures.length}) <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}
        </div>
      </section>

      <About settings={settings} teaser />
      <WhyChooseUs />
      <LocationsTeaser locations={locations} ventures={ventures} />

      {teaser.length > 0 && (
        <section className="bg-ivory py-20 sm:py-24">
          <div className="container-x">
            <SectionHeading eyebrow={t("home.gallery.eyebrow")} title={t("home.gallery.title")}>
              {t("home.gallery.text")}
            </SectionHeading>
            <div className="mt-12">
              <GalleryGrid items={teaser} compact />
            </div>
            <div className="mt-10 text-center">
              <Link href="/gallery" className="btn-outline px-6 py-3">
                {t("nav.gallery")} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      )}

      <CtaBand settings={settings} />
    </>
  );
}
