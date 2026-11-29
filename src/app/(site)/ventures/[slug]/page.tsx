import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  ChevronRight,
  Download,
  FileText,
  IndianRupee,
  LandPlot,
  Layers,
  MapPin,
  Navigation,
  Phone,
  Ruler,
  Sparkles,
} from "lucide-react";
import { getPublishedVentures, getSettings, getVentureBySlug } from "@/lib/queries";
import { getT } from "@/lib/i18n/server";
import { fill } from "@/lib/i18n/dictionary";
import { AmenityIcon } from "@/lib/amenity-icons";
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
import Reveal from "@/components/Reveal";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { paragraphs } from "@/components/home/About";
import { SaleStatusPill } from "@/components/ventures/VentureBits";
import VentureGallery from "@/components/ventures/VentureGallery";
import PlotAvailability from "@/components/ventures/PlotAvailability";
import LayoutExplorer from "@/components/viewer/LayoutExplorer";
import EnquirySection from "@/components/enquiry/EnquirySection";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await getVentureBySlug(slug);
  if (!v) return { title: "Venture not found", robots: { index: false } };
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

function Section({ id, title, icon, children, className = "" }: { id: string; title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-28 ${className}`}>
      <Reveal>
        <h2 id={`${id}-title`} className="flex items-center gap-3 text-2xl font-semibold text-navy-950 sm:text-3xl">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">{icon}</span>
          {title}
        </h2>
      </Reveal>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default async function VentureDetailPage({ params }: Props) {
  const { slug } = await params;
  const [v, settings, all, { t, lang }] = await Promise.all([getVentureBySlug(slug), getSettings(), getPublishedVentures(), getT()]);
  if (!v) notFound();

  const photos = v.images.filter((i) => i.type !== "LAYOUT");
  const ordered = [...photos.filter((i) => i.type === "COVER"), ...photos.filter((i) => i.type !== "COVER")];
  const layouts = v.images.filter((i) => i.type === "LAYOUT");
  const c = v.plotCounts;
  const approval = [v.approvalType, v.approvalNumber].filter(Boolean).join(" · ");
  const totalPlots = v.totalPlots ?? (c.total || null);
  const longParas = paragraphs(v.longDescription);
  const mapQuery = v.address || (v.location ? `${v.location}, Andhra Pradesh` : null);
  const embed = mapsEmbedUrl({ lat: v.latitude, lng: v.longitude, query: mapQuery });
  const directions = mapsDirectionsUrl({ lat: v.latitude, lng: v.longitude, link: v.mapLink, query: mapQuery });
  const waMsg = `Hello ${settings.companyName}, I am interested in ${v.name}. Please share details and availability.`;
  const wa = whatsappHref(settings.whatsapp, waMsg);
  const tel = telHref(settings.phone);

  const facts = [
    v.location || v.address
      ? { icon: <MapPin className="size-4" />, label: t("venture.location"), value: [v.location, v.address].filter(Boolean).join(" — ") }
      : null,
    { icon: <IndianRupee className="size-4" />, label: t("venture.price"), value: v.priceText ?? t("venture.priceOnRequest") },
    v.priceUnit ? { icon: <Ruler className="size-4" />, label: t("venture.priceUnit"), value: PRICE_UNIT_LABEL[v.priceUnit] } : null,
    v.plotSizeRange ? { icon: <LandPlot className="size-4" />, label: t("venture.plotSizes"), value: v.plotSizeRange } : null,
    approval ? { icon: <BadgeCheck className="size-4" />, label: t("venture.approval"), value: approval } : null,
    totalPlots ? { icon: <Layers className="size-4" />, label: t("venture.totalPlots"), value: String(totalPlots) } : null,
    c.total > 0 ? { icon: <Sparkles className="size-4" />, label: t("venture.availablePlots"), value: String(c.AVAILABLE) } : null,
  ].filter((x): x is { icon: React.JSX.Element; label: string; value: string } => !!x);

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
    ...(v.latitude != null && v.longitude != null
      ? { geo: { "@type": "GeoCoordinates", latitude: v.latitude, longitude: v.longitude } }
      : {}),
    ...(v.mapLink ? { hasMap: v.mapLink } : {}),
  };

  return (
    <>
      {/* (a) Hero */}
      <section className="relative overflow-hidden bg-navy-950 pb-12 pt-8 text-white sm:pb-16 sm:pt-10">
        <div className="bg-blueprint absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-navy-100/80">
            <Link href="/" className="hover:text-gold-300">{t("nav.home")}</Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link href="/ventures" className="hover:text-gold-300">{t("nav.ventures")}</Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <span className="text-gold-300" aria-current="page">{v.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <VentureGallery images={ordered} name={v.name} />
            </div>
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <SaleStatusPill status={v.saleStatus} />
                {v.isTuda && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
                    <BadgeCheck className="size-3.5" aria-hidden /> {t("venture.tuda")}
                  </span>
                )}
              </div>
              <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">{v.name}</h1>
              {v.location && (
                <p className="mt-3 flex items-start gap-2 text-lg text-navy-100/90">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold-400" aria-hidden /> {v.location}
                </p>
              )}
              {v.shortDescription && <p className="mt-5 leading-relaxed text-navy-100/85">{v.shortDescription}</p>}

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-100/70">{t("venture.price")}</p>
                <p className="mt-1 font-display text-3xl font-semibold text-gold-400">{v.priceText ?? t("venture.priceOnRequest")}</p>
                {c.total > 0 && (
                  <p className="mt-2 text-sm text-navy-100/85">
                    {fill(t("venture.availableOf"), { a: c.AVAILABLE, b: totalPlots ?? c.total })}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#enquire" className="btn-gold flex-1 px-5 py-3.5">{t("cta.enquire")}</a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 px-5 py-3.5">
                    <WhatsAppIcon className="size-4" /> {t("cta.whatsapp")}
                  </a>
                )}
                {tel && (
                  <a href={tel} className="btn-outline-light flex-1 px-5 py-3.5">
                    <Phone className="size-4" aria-hidden /> {t("cta.call")}
                  </a>
                )}
              </div>
              {(v.developerName || v.marketedBy) && (
                <p className="mt-5 text-sm text-navy-100/80">
                  {v.developerName && (
                    <span>
                      {t("venture.developer")}: <span className="font-semibold text-white">{v.developerName}</span>
                    </span>
                  )}
                  {v.developerName && v.marketedBy && <span aria-hidden> · </span>}
                  {v.marketedBy && (
                    <span>
                      {t("venture.marketedBy")}: <span className="font-semibold text-white">{v.marketedBy}</span>
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="bg-ivory py-14 sm:py-20">
        <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 space-y-16 lg:col-span-8">
            {/* (b) Key facts */}
            <Section id="facts" title={t("venture.keyFacts")} icon={<Building2 className="size-5" aria-hidden />}>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{t("venture.status")}</dt>
                  <dd className="mt-1 font-display text-xl font-semibold text-navy-950">
                    {v.name} — {t(`sale.${v.saleStatus}` as const)}
                  </dd>
                </div>
                {facts.map((f) => (
                  <div key={f.label} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                      <span className="text-gold-600" aria-hidden>{f.icon}</span> {f.label}
                    </dt>
                    <dd className="mt-1 font-semibold text-navy-950">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            {/* (c) Description + highlights */}
            {(longParas.length > 0 || v.highlights.length > 0) && (
              <Section id="about" title={t("venture.about")} icon={<FileText className="size-5" aria-hidden />}>
                {longParas.map((p, i) => (
                  <p key={i} className="mb-4 whitespace-pre-line text-[17px] leading-relaxed text-muted">{p}</p>
                ))}
                {v.highlights.length > 0 && (
                  <div className="mt-6 rounded-3xl bg-navy-950 p-6 text-white sm:p-8">
                    <h3 className="font-sans text-sm font-bold uppercase tracking-[0.16em] text-gold-400">{t("venture.highlights")}</h3>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {v.highlights.map((h, i) => (
                        <li key={i} className="flex gap-3 leading-snug text-navy-100">
                          <span className="mt-1.5 size-2 shrink-0 rotate-45 bg-gold-500" aria-hidden />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Section>
            )}

            {/* (d) Amenities */}
            {v.amenities.length > 0 && (
              <Section id="amenities" title={t("venture.amenities")} icon={<Sparkles className="size-5" aria-hidden />}>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {v.amenities.map((a) => (
                    <li key={a.id} className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-4 text-center shadow-card">
                      <span className="flex size-14 items-center justify-center rounded-2xl bg-gold-300/25 text-bronze">
                        <AmenityIcon iconKey={a.key} className="size-7" />
                      </span>
                      <span className="text-sm font-semibold leading-snug text-navy-950">{lang === "te" && a.nameTe ? a.nameTe : a.name}</span>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {/* (e) Layout plan */}
            {layouts.length > 0 && (
              <Section id="layout" title={t("venture.layout")} icon={<LandPlot className="size-5" aria-hidden />}>
                <LayoutExplorer layouts={layouts} fileBase={v.slug} />
              </Section>
            )}

            {/* (f) Plot availability */}
            <Section id="plots" title={t("venture.plots")} icon={<Layers className="size-5" aria-hidden />}>
              {v.plots.length ? (
                <PlotAvailability plots={v.plots} />
              ) : (
                <p className="rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">{t("venture.plotsEmpty")}</p>
              )}
            </Section>

            {/* (g) Map */}
            {embed && (
              <Section id="map" title={t("venture.map")} icon={<MapPin className="size-5" aria-hidden />}>
                <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
                  <div className="relative aspect-[4/3] sm:aspect-[16/9]">
                    <iframe
                      title={`${t("venture.map")}: ${v.name}`}
                      src={embed}
                      className="absolute inset-0 h-full w-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                  <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted">{v.address ?? v.location}</p>
                    {directions && (
                      <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-gold shrink-0 px-5 py-2.5">
                        <Navigation className="size-4" aria-hidden /> {t("cta.directions")}
                      </a>
                    )}
                  </div>
                </div>
              </Section>
            )}

            {/* (h) Documents */}
            {v.documents.length > 0 && (
              <Section id="documents" title={t("venture.documents")} icon={<FileText className="size-5" aria-hidden />}>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {v.documents.map((d) => (
                    <li key={d.id} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                        <FileText className="size-6" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-navy-950">{d.title}</span>
                        <span className="text-xs text-muted">
                          {DOCUMENT_TYPE_LABEL[d.type]} · PDF{d.bytes ? ` · ${formatBytes(d.bytes)}` : ""}
                        </span>
                      </span>
                      <a href={d.url} target="_blank" rel="noopener noreferrer" download className="btn-navy shrink-0 px-3.5 py-2" aria-label={`${t("cta.download")} ${d.title}`}>
                        <Download className="size-4" aria-hidden /> <span className="hidden sm:inline">{t("cta.download")}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          {/* Sticky enquiry card */}
          <aside className="lg:col-span-4" aria-label={t("venture.enquire")}>
            <div className="sticky top-28 rounded-3xl border border-line bg-white p-6 shadow-lift">
              <p className="eyebrow">{t("cta.enquire")}</p>
              <p className="mt-3 font-display text-2xl font-semibold text-navy-950">{t("venture.interested")}</p>
              <p className="mt-2 text-sm text-muted">{t("venture.interestedText")}</p>
              <p className="mt-5 font-display text-2xl font-semibold text-gold-600">{v.priceText ?? t("venture.priceOnRequest")}</p>
              <div className="mt-5 grid gap-2">
                <a href="#enquire" className="btn-gold py-3">{t("cta.sendEnquiry")}</a>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp py-3">
                    <WhatsAppIcon className="size-4" /> {t("cta.whatsappEnquiry")}
                  </a>
                )}
                {tel && (
                  <a href={tel} className="btn-outline py-3">
                    <Phone className="size-4" aria-hidden /> {settings.phone}
                  </a>
                )}
              </div>
              <nav aria-label="On this page" className="mt-6 hidden border-t border-line pt-4 text-sm lg:block">
                <ul className="space-y-1.5">
                  {[
                    ["facts", t("venture.keyFacts")],
                    ...(longParas.length || v.highlights.length ? [["about", t("venture.about")]] : []),
                    ...(v.amenities.length ? [["amenities", t("venture.amenities")]] : []),
                    ...(layouts.length ? [["layout", t("venture.layout")]] : []),
                    ["plots", t("venture.plots")],
                    ...(embed ? [["map", t("venture.map")]] : []),
                    ...(v.documents.length ? [["documents", t("venture.documents")]] : []),
                  ].map(([id, label]) => (
                    <li key={id}>
                      <a href={`#${id}`} className="flex items-center gap-2 text-muted transition hover:text-navy-950">
                        <ChevronRight className="size-3.5 text-gold-600" aria-hidden /> {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        </div>
      </div>

      {/* (i) Enquiry form */}
      <EnquirySection
        settings={settings}
        ventures={all.map((x) => ({ slug: x.slug, name: x.name }))}
        fixedVenture={{ slug: v.slug, name: v.name }}
        title={t("venture.enquire")}
      />

      {/* (j) Developer / Marketed by */}
      {(v.developerName || v.marketedBy) && (
        <div className="border-t border-white/10 bg-navy-950 py-5 text-center text-sm text-navy-100/85">
          <div className="container-x">
            {v.developerName && (
              <span>
                {t("venture.developer")}: <strong className="text-white">{v.developerName}</strong>
              </span>
            )}
            {v.developerName && v.marketedBy && <span className="mx-3 text-gold-500" aria-hidden>◆</span>}
            {v.marketedBy && (
              <span>
                {t("venture.marketedBy")}: <strong className="text-white">{v.marketedBy}</strong>
              </span>
            )}
          </div>
        </div>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
