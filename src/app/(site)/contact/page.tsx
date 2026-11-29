import type { Metadata } from "next";
import { getPublishedVentures, getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import PageHero from "@/components/classic/PageHero";
import EnquirySection from "@/components/enquiry/EnquirySection";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: "Contact Us",
    description: `Enquire with ${s.companyName} about plot availability, prices and site visits.${s.phone ? ` Call ${s.phone}.` : ""}`,
    alternates: { canonical: "/contact" },
    openGraph: { url: "/contact" },
  };
}

export default async function ContactPage() {
  const [settings, ventures, { t }] = await Promise.all([getSettings(), getPublishedVentures(), getT()]);
  return (
    <>
      <PageHero eyebrow={t("nav.contact")} title={t("contact.title")} crumbs={[{ label: t("nav.home"), href: "/" }, { label: t("nav.contact") }]}>
        {t("contact.subtitle")}
      </PageHero>
      <EnquirySection settings={settings} ventures={ventures.map((v) => ({ slug: v.slug, name: v.name }))} />
    </>
  );
}
