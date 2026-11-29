import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronRight, Download, FileText, MapPin, Navigation, Phone } from "lucide-react";
import { getPublishedVentures, getSettings, getVentureBySlug, getVentureForPreview } from "@/lib/queries";
import { getAdmin } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/dictionary";
import { AmenityIcon } from "@/lib/amenity-icons";
import { WhyIcon } from "@/lib/why-icons";
import {
  DOCUMENT_TYPE_LABEL,
  PRICE_UNIT_LABEL,
  formatBytes,
  mapsDirectionsUrl,
  mapsEmbedUrl,
  telHref,
  whatsappHref,
} from "@/lib/format";
import { SITE_URL, absoluteUrl } from "@/lib/site-url";
import type { ImageDTO } from "@/lib/types";
import Reveal from "@/components/Reveal";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { paragraphs } from "@/components/home/About";
import { SaleStatusPill } from "@/components/ventures/VentureBits";
import EnquirySection from "@/components/enquiry/EnquirySection";
import SectionNav, { type NavItem } from "@/components/ventures/microsite/SectionNav";
import HeroSlider from "@/components/ventures/microsite/HeroSlider";
import StatValue from "@/components/ventures/microsite/StatValue";
import PlotExplorer from "@/components/ventures/microsite/PlotExplorer";
import MicrositeModals, { BrochureButton, EnquireButton } from "@/components/ventures/microsite/modals";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> };

/**
 * Published ventures for everyone. `?preview=1` additionally shows a DRAFT, but only to a
 * signed-in admin (session verified on the server) — visitors still get a 404.
 */
async function loadVenture(slug: string, preview?: string) {
  const published = await getVentureBySlug(slug);
  if (published) return { v: published, isPreview: false };
  if (preview === "1" && (await getAdmin().catch(() => null))) {
    const draft = await getVentureForPreview(slug);
    if (draft) return { v: draft, isPreview: true };
  }
  return { v: null, isPreview: false };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const { v, isPreview } = await loadVenture(slug, preview);
  if (!v) return { title: "Venture not found", robots: { index: false } };
  if (isPreview) return { title: `Preview: ${v.name}`, robots: { index: false, follow: false } };
  const title = v.seoTitle || `${v.name}${v.location ? ` — Plots in ${v.location}` : ""}`;
  const description =
    v.seoDescription || v.shortDescription || `Residential open plots at ${v.name}${v.location ? `, ${v.location}` : ""}.`;
  const image = v.cover;
  return {
    title,
    description,
    alternates: { canonical: `/ventures/${v.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/ventures/${v.slug}`,
      ...(image ? { images: [{ url: absoluteUrl(image.display), width: image.width, height: image.height, alt: image.alt }] } : {}),
    },
  };
}

const HERO_ORDER: Record<ImageDTO["type"], number> = { COVER: 0, GALLERY: 1, SITE_PHOTO: 2, BROCHURE: 3, LAYOUT: 9 };

function Head({ eyebrow, title, id, tone = "light", children }: { eyebrow: string; title: string; id: string; tone?: "light" | "dark"; children?: React.ReactNode }) {
  return (
    <Reveal className="max-w-3xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className={`mt-3 text-3xl font-semibold leading-tight sm:text-4xl ${tone === "dark" ? "text-white" : "text-navy-950"}`}>
        {title}
      </h2>
      {children && <div className={`mt-4 text-lg leading-relaxed ${tone === "dark" ? "text-navy-100/85" : "text-muted"}`}>{children}</div>}
    </Reveal>
  );
}

export default async function VentureDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const [{ v, isPreview }, settings, all, { t, lang }] = await Promise.all([
    loadVenture(slug, preview),
    getSettings(),
    getPublishedVentures(),
    getT(),
  ]);
  if (!v) notFound();

  const slides = v.images.filter((i) => i.type !== "LAYOUT").sort((a, b) => HERO_ORDER[a.type] - HERO_ORDER[b.type]);
  const layouts = v.images.filter((i) => i.type === "LAYOUT");
  const c = v.plotCounts;
  const approval = [v.approvalType, v.approvalNumber].filter(Boolean).join(" · ");
  const totalPlots = v.totalPlots ?? (c.total || null);
  const longParas = paragraphs(v.longDescription);
  const mapQuery = v.address || (v.location ? `${v.location}, Andhra Pradesh` : null);
  const embed = v.mapEmbedUrl || mapsEmbedUrl({ lat: v.latitude, lng: v.longitude, query: mapQuery });
  const directions = mapsDirectionsUrl({ lat: v.latitude, lng: v.longitude, link: v.mapLink, query: mapQuery });
  const wa = whatsappHref(settings.whatsapp, `Hello ${settings.companyName}, I am interested in ${v.name}. Please share details and availability.`);
  const tel = telHref(settings.phone);
  const venture = { slug: v.slug, name: v.name };

  const facts = [
    v.priceUnit ? { label: t("venture.priceUnit"), value: PRICE_UNIT_LABEL[v.priceUnit] } : null,
    v.plotSizeRange ? { label: t("venture.plotSizes"), value: v.plotSizeRange } : null,
    approval ? { label: t("venture.approval"), value: approval } : null,
    totalPlots ? { label: t("venture.totalPlots"), value: String(totalPlots) } : null,
    c.total > 0 ? { label: t("venture.availablePlots"), value: String(c.AVAILABLE) } : null,
    v.address ? { label: t("venture.address"), value: v.address } : null,
  ].filter((x): x is { label: string; value: string } => !!x);

  const hasBrochureSection = !!v.brochure || v.documents.length > 0;
  const hasLocation = !!(v.locationText || v.nearby.length || embed);
  const hasAbout = v.stats.length > 0 || longParas.length > 0 || facts.length > 0 || v.highlights.length > 0;

  const nav: NavItem[] = [
    { id: "overview", label: t("micro.nav.overview") },
    ...(hasBrochureSection ? [{ id: "brochure", label: t("micro.nav.brochure") }] : []),
    ...(hasLocation ? [{ id: "location", label: t("micro.nav.location") }] : []),
    ...(v.amenities.length ? [{ id: "amenities", label: t("micro.nav.amenities") }] : []),
    { id: "plots", label: t("micro.nav.plots") },
    { id: "enquire", label: t("micro.nav.enquire") },
  ];

  const placeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: v.name,
    url: `${SITE_URL}/ventures/${v.slug}`,
    ...(v.shortDescription ? { description: v.shortDescription } : {}),
    ...(v.cover ? { image: absoluteUrl(v.cover.display) } : {}),
    address: {
      "@type": "PostalAddress",
      ...(v.address ? { streetAddress: v.address } : {}),
      ...(v.location ? { addressLocality: v.location } : {}),
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
    ...(v.latitude != null && v.longitude != null ? { geo: { "@type": "GeoCoordinates", latitude: v.latitude, longitude: v.longitude } } : {}),
    ...(v.mapLink ? { hasMap: v.mapLink } : {}),
  };

  return (
    <>
      {isPreview && (
        <div role="status" className="sticky top-0 z-[60] bg-amber-400 px-4 py-2.5 text-center text-sm font-bold text-navy-950 shadow">
          {t("micro.draftPreview")}
        </div>
      )}
      <SectionNav items={nav} />

      {/* 1. Hero */}
      <section id="overview" aria-label={v.name} className="scroll-mt-36 bg-navy-950 text-white">
        <div className="relative">
          <div className="relative h-[52vh] min-h-[300px] max-h-[760px] bg-[#0b1a3d] lg:h-[80vh]">
            {slides.length ? (
              <HeroSlider images={slides} name={v.name} />
            ) : (
              <div className="bg-blueprint absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-900 via-navy-950 to-[#0b1a3d] p-6 text-center lg:items-end lg:pr-[12%]">
                <span className="flex size-20 items-center justify-center rounded-3xl border border-gold-500/40 bg-white/5 text-gold-400">
                  <MapPin className="size-9" aria-hidden />
                </span>
                <span className="max-w-sm font-display text-2xl text-white/90">{v.location ?? v.name}</span>
                <span className="text-sm text-navy-100/70">{t("venture.noPhotos")}</span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[58%] bg-gradient-to-r from-navy-950 via-navy-950/85 to-transparent lg:block" aria-hidden />
          </div>

          <div className="container-x relative py-8 lg:pointer-events-none lg:absolute lg:inset-0 lg:flex lg:items-center lg:py-0">
            <div className="lg:pointer-events-auto lg:max-w-xl">
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-navy-100/80">
                <Link href="/" className="hover:text-gold-300">{t("nav.home")}</Link>
                <ChevronRight className="size-3.5" aria-hidden />
                <Link href="/ventures" className="hover:text-gold-300">{t("nav.ventures")}</Link>
              </nav>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <SaleStatusPill status={v.saleStatus} />
                {v.isTuda && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
                    <BadgeCheck className="size-3.5" aria-hidden /> {t("venture.tuda")}
                  </span>
                )}
              </div>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.1] sm:text-5xl xl:text-6xl">{v.name}</h1>
              {v.location && (
                <p className="mt-3 flex items-start gap-2 text-lg text-navy-100/90">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold-400" aria-hidden /> {v.location}
                </p>
              )}
              <p className="mt-5 font-display text-2xl font-semibold text-gold-400 sm:text-3xl">{v.priceText ?? t("venture.priceOnRequest")}</p>
              {c.total > 0 && (
                <p className="mt-1 text-sm text-navy-100/85">{fill(t("venture.availableOf"), { a: c.AVAILABLE, b: totalPlots ?? c.total })}</p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <EnquireButton className="btn-gold px-6 py-3.5 text-[15px]">{t("cta.enquire")}</EnquireButton>
                {v.brochure && (
                  <BrochureButton className="btn-outline-light px-6 py-3.5 text-[15px]">
                    <Download className="size-4" aria-hidden /> {t("micro.downloadBrochure")}
                  </BrochureButton>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Why invest */}
      {v.whyCards.length > 0 && (
        <section aria-labelledby="why-title" className="bg-ivory py-16 sm:py-20">
          <div className="container-x">
            <Head eyebrow={t("micro.whyEyebrow")} title={t("micro.whyTitle")} id="why-title" />
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {v.whyCards.map((w, i) => (
                <Reveal as="li" key={i} delay={i * 90} className="h-full">
                  <div className="h-full rounded-3xl border border-sand-200 bg-white p-7 shadow-card">
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
                      <WhyIcon iconKey={w.icon} className="size-7" />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold text-navy-950">{w.title}</h3>
                    {w.text && <p className="mt-3 leading-relaxed text-muted">{w.text}</p>}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 3. About project */}
      {hasAbout && (
        <section aria-labelledby="about-title" className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-20">
          <div className="bg-blueprint absolute inset-0 opacity-60" aria-hidden />
          <div className="container-x relative">
            <Head eyebrow={t("micro.aboutEyebrow")} title={t("micro.aboutTitle")} id="about-title" tone="dark">
              {v.shortDescription}
            </Head>
            {v.stats.length > 0 && (
              <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
                {v.stats.map((s, i) => (
                  <div key={i} className="flex flex-col-reverse bg-navy-950/90 p-6 text-center">
                    <dt className="mt-1 text-sm font-semibold uppercase tracking-wider text-navy-100/75">{s.label}</dt>
                    <dd className="font-display text-4xl font-semibold text-gold-400">
                      <StatValue value={s.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {(longParas.length > 0 || facts.length > 0) && (
              <div className="mt-10 grid gap-8 lg:grid-cols-12">
                {longParas.length > 0 && (
                  <div className="space-y-4 text-[17px] leading-relaxed text-navy-100/85 lg:col-span-7">
                    {longParas.map((p, i) => (
                      <p key={i} className="whitespace-pre-line">{p}</p>
                    ))}
                  </div>
                )}
                {facts.length > 0 && (
                  <dl className={`grid gap-3 sm:grid-cols-2 ${longParas.length ? "lg:col-span-5" : "lg:col-span-12 lg:grid-cols-3"}`}>
                    {facts.map((f) => (
                      <div key={f.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                        <dt className="text-xs font-semibold uppercase tracking-wider text-navy-100/70">{f.label}</dt>
                        <dd className="mt-1 font-semibold text-white">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
            {v.highlights.length > 0 && (
              <div className="mt-10">
                <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-gold-300">{t("micro.highlights")}</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {v.highlights.map((h, i) => (
                    <li key={i} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-navy-100/90">
                      <span className="mt-1.5 size-2 shrink-0 rotate-45 bg-gold-400" aria-hidden />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Brochure */}
      {hasBrochureSection && (
        <section id="brochure" aria-labelledby="brochure-title" className="scroll-mt-36 bg-white py-16 sm:py-20">
          <div className="container-x grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Head eyebrow={t("micro.brochureEyebrow")} title={t("micro.brochureTitle")} id="brochure-title">
                {t("micro.brochureText")}
              </Head>
              {v.brochure && (
                <BrochureButton className="btn-gold mt-8 px-7 py-3.5 text-[15px]">
                  <Download className="size-4" aria-hidden /> {t("micro.downloadBrochure")}
                </BrochureButton>
              )}
              {v.documents.length > 0 && (
                <div className="mt-10">
                  <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-muted">{t("micro.otherDocs")}</h3>
                  <ul className="mt-3 grid gap-3">
                    {v.documents.map((d) => (
                      <li key={d.id} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-3.5">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                          <FileText className="size-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-navy-950">{d.title}</span>
                          <span className="text-xs text-muted">
                            {DOCUMENT_TYPE_LABEL[d.type]} · PDF{d.bytes ? ` · ${formatBytes(d.bytes)}` : ""}
                          </span>
                        </span>
                        <a href={d.url} target="_blank" rel="noopener noreferrer" download className="btn-navy shrink-0 px-3.5 py-2" aria-label={`${t("cta.download")} ${d.title}`}>
                          <Download className="size-4" aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {v.brochure && (
              <div className="lg:col-span-7">
                <BrochureButton className="group block w-full text-left">
                  {v.brochure.preview && !v.brochure.isPdf ? (
                    <span className="frame-classic relative block aspect-[4/3] overflow-hidden rounded-3xl bg-[#f4f2ec] shadow-lift ring-1 ring-line">
                      <Image
                        src={v.brochure.preview}
                        alt={`${v.name} — ${t("micro.brochureTitle")}`}
                        fill
                        sizes="(min-width:1024px) 55vw, 100vw"
                        className="object-contain p-3 transition duration-500 group-hover:scale-[1.02]"
                      />
                    </span>
                  ) : (
                    <span className="flex aspect-[4/3] flex-col items-center justify-center gap-4 rounded-3xl bg-navy-950 text-white shadow-lift">
                      <FileText className="size-16 text-gold-400" aria-hidden />
                      <span className="font-display text-2xl">{t("micro.pdf")}</span>
                      <span className="text-sm text-navy-100/75">{v.name}</span>
                    </span>
                  )}
                  <span className="sr-only">{t("micro.downloadBrochure")}</span>
                </BrochureButton>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Location */}
      {hasLocation && (
        <section id="location" aria-labelledby="location-title" className="scroll-mt-36 bg-ivory py-16 sm:py-20">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Head eyebrow={t("micro.locationEyebrow")} title={t("micro.locationTitle")} id="location-title">
                {v.locationText ?? v.address}
              </Head>
              {v.nearby.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-sans text-sm font-bold uppercase tracking-[0.14em] text-muted">{t("micro.nearby")}</h3>
                  <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
                    {v.nearby.map((n, i) => (
                      <li key={i} className="flex items-center justify-between gap-4 px-4 py-3">
                        <span className="flex items-start gap-3 text-navy-950">
                          <span className="mt-2 size-1.5 shrink-0 rotate-45 bg-gold-500" aria-hidden />
                          {n.label}
                        </span>
                        {n.distanceText && (
                          <span className="shrink-0 rounded-full bg-navy-900 px-3 py-1 text-xs font-bold text-white">{n.distanceText}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {embed && (
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
                  <div className="relative aspect-[4/3] sm:aspect-[16/11]">
                    <iframe
                      title={`${t("venture.map")}: ${v.name}`}
                      src={embed}
                      className="absolute inset-0 h-full w-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                  {directions && (
                    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-muted">{v.address ?? v.location}</p>
                      <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-gold shrink-0 px-5 py-2.5">
                        <Navigation className="size-4" aria-hidden /> {t("cta.directions")}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. Amenities */}
      {v.amenities.length > 0 && (
        <section id="amenities" aria-labelledby="amenities-title" className="scroll-mt-36 bg-white py-16 sm:py-20">
          <div className="container-x">
            <Head eyebrow={t("micro.nav.amenities")} title={t("venture.amenities")} id="amenities-title" />
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {v.amenities.map((a) => (
                <li key={a.id} className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-paper p-4 text-center">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-navy-900 text-gold-400">
                    <AmenityIcon iconKey={a.key} className="size-7" />
                  </span>
                  <span className="text-sm font-semibold leading-snug text-navy-950">{lang === "te" && a.nameTe ? a.nameTe : a.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 7 & 8. Availability summary + plot details */}
      <PlotExplorer
        ventureName={v.name}
        phases={v.phases}
        plots={v.plots}
        layouts={layouts}
        companyName={settings.companyName}
        whatsapp={settings.whatsapp}
      />

      {/* 9. Developer / Marketed by — exactly as entered */}
      {(v.developerName || v.marketedBy) && (
        <div className="border-y border-sand-200 bg-sand-50 py-5 text-center text-sm text-navy-900/85">
          <div className="container-x">
            {v.developerName && (
              <span>
                {t("venture.developer")}: <strong className="text-navy-950">{v.developerName}</strong>
              </span>
            )}
            {v.developerName && v.marketedBy && <span className="mx-3 text-gold-600" aria-hidden>◆</span>}
            {v.marketedBy && (
              <span>
                {t("venture.marketedBy")}: <strong className="text-navy-950">{v.marketedBy}</strong>
              </span>
            )}
          </div>
        </div>
      )}

      {/* 10. Enquiry */}
      <EnquirySection settings={settings} ventures={all.map((x) => ({ slug: x.slug, name: x.name }))} fixedVenture={venture} title={t("venture.enquire")} />

      {/* 11. Footer CTA */}
      <section aria-labelledby="cta-title" className="bg-ivory py-16">
        <div className="container-x">
          <div className="frame-classic rounded-[2rem] bg-sand-100 px-6 py-12 text-center ring-1 ring-sand-300 sm:px-12">
            <h2 id="cta-title" className="text-3xl font-semibold text-navy-950 sm:text-4xl">
              {fill(t("micro.ctaTitle"), { name: v.name })}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{t("micro.ctaText")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <EnquireButton className="btn-navy px-7 py-3.5">{t("cta.enquire")}</EnquireButton>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp px-7 py-3.5">
                  <WhatsAppIcon className="size-4" /> {t("cta.whatsapp")}
                </a>
              )}
              {tel && (
                <a href={tel} className="btn-outline px-7 py-3.5">
                  <Phone className="size-4" aria-hidden /> {t("cta.callNow")}
                </a>
              )}
            </div>
            <nav aria-label={t("micro.quickLinks")} className="mt-8 border-t border-sand-300 pt-6">
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold">
                {nav.map((n) => (
                  <li key={n.id}>
                    <a href={`#${n.id}`} className="text-navy-800 underline-offset-4 hover:text-navy-950 hover:underline">
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      <MicrositeModals venture={venture} brochure={v.brochure} phone={settings.phone} whatsapp={settings.whatsapp} companyName={settings.companyName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
