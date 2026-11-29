import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import About from "@/components/home/About";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: "About Us",
    description: `About ${s.companyName} — residential open plots in well-connected locations around Tirupati.`,
    alternates: { canonical: "/about" },
    openGraph: { url: "/about" },
  };
}

export default async function AboutPage() {
  const [settings, { t }] = await Promise.all([getSettings(), getT()]);
  return (
    <>
      <PageHero eyebrow={t("nav.about")} title={t("about.title")} crumbs={[{ label: t("nav.home"), href: "/" }, { label: t("nav.about") }]}>
        {settings.tagline ?? settings.companyName}
      </PageHero>
      <About settings={settings} />
      <WhyChooseUs />
      <CtaBand settings={settings} />
    </>
  );
}
