import type { Metadata } from "next";
import { getLocations, getPublishedVentures, getSettings } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import { LangProvider } from "@/lib/i18n/client";
import { SITE_URL, absoluteUrl } from "@/lib/site-url";
import { ViewerProvider } from "@/components/viewer/Viewer";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingActions from "@/components/site/FloatingActions";
import { statusColorCss } from "@/lib/status-colors";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const description =
    s.heroSubtitle ??
    "Residential open plots in strategically located destinations around Tirupati, Renigunta, R. Mallavaram and Srikalahasti, Andhra Pradesh.";
  const image = s.heroImage ?? s.logo;
  return {
    title: { default: `${s.companyName} | Residential Open Plots around Tirupati`, template: `%s | ${s.companyName}` },
    description,
    keywords: [
      "open plots Tirupati",
      "plots in Renigunta",
      "R. Mallavaram plots",
      "Srikalahasti plots",
      "TUDA approved layouts",
      "residential plots Andhra Pradesh",
    ],
    openGraph: {
      type: "website",
      siteName: s.companyName,
      title: `${s.companyName} — ${s.tagline ?? s.heroTitle}`,
      description,
      url: SITE_URL,
      images: [{ url: absoluteUrl(image.src), width: image.width, height: image.height }],
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, ventures, locations, { lang, t }] = await Promise.all([
    getSettings(),
    getPublishedVentures(),
    getLocations(),
    getT(),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: settings.companyName,
    url: SITE_URL,
    logo: absoluteUrl(settings.logo.src),
    image: absoluteUrl((settings.heroImage ?? settings.logo).src),
    ...(settings.heroSubtitle ? { description: settings.heroSubtitle } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.address
      ? { address: { "@type": "PostalAddress", streetAddress: settings.address, addressRegion: "Andhra Pradesh", addressCountry: "IN" } }
      : {}),
    areaServed: locations.map((l) => ({ "@type": "Place", name: l.name })),
    sameAs: Object.values(settings.social).filter(Boolean),
  };

  return (
    <LangProvider lang={lang}>
      <style dangerouslySetInnerHTML={{ __html: statusColorCss(settings.statusColors) }} />
      <ViewerProvider>
        <a
          href="#main"
          className="sr-only z-[200] rounded-lg bg-gold-500 px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t("nav.skip")}
        </a>
        <Header settings={settings} />
        <main id="main">{children}</main>
        <Footer settings={settings} ventures={ventures.map((v) => ({ slug: v.slug, name: v.name }))} />
        <FloatingActions settings={settings} />
      </ViewerProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />
    </LangProvider>
  );
}
