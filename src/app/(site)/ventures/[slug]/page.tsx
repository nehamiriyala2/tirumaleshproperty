import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronRight,
  CircleCheck,
  FileText,
  Info,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Ruler,
  ShieldCheck,
  Tag,
  Trees,
} from "lucide-react";
import { getVenture, ventures, type Img, type Venture } from "@/data/ventures";
import { site } from "@/data/site";
import { mapsDirectionsUrl, mapsEmbedUrl, mapsPinUrl } from "@/lib/maps";
import { ventureWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/BrandIcons";
import Reveal from "@/components/Reveal";
import LayoutExplorer from "@/components/viewer/LayoutExplorer";
import { ViewerTrigger } from "@/components/viewer/Viewer";
import EnquirySection from "@/components/enquiry/EnquirySection";
import { StatusPill, VentureCover } from "@/components/ventures/VentureBits";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ventures.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = getVenture((await params).slug);
  if (!v) return {};
  const img = v.cover ?? site.founder.image;
  return {
    title: `${v.name} — ${v.location}`,
    description: v.summary,
    alternates: { canonical: `/ventures/${v.slug}` },
    openGraph: { title: `${v.name} | ${site.name}`, description: v.summary, images: [{ url: img.src }] },
  };
}

function Section({ id, eyebrow, title, Icon, children }: { id?: string; eyebrow: string; title: string; Icon: typeof Info; children: React.ReactNode }) {
  return (
    <Reveal as="section" id={id} className="scroll-mt-28">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-navy-950 sm:text-3xl">
        <Icon className="size-6 shrink-0 text-gold-600" /> {title}
      </h2>
      <div className="mt-6">{children}</div>
    </Reveal>
  );
}

function ImageGrid({ images, label }: { images: Img[]; label: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {images.map((img, i) => (
        <ViewerTrigger key={img.src} images={images} index={i} label={`${label}: ${img.caption ?? img.alt}`} className="group overflow-hidden rounded-2xl bg-[#f4f2ec] text-left ring-1 ring-line">
          <span className="relative block aspect-[16/10]">
            <Image src={img.src} alt={img.alt} fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
          </span>
          {img.caption && <span className="block px-4 py-3 text-sm font-semibold text-navy-950">{img.caption}</span>}
        </ViewerTrigger>
      ))}
    </div>
  );
}

function PendingNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-3 rounded-2xl border border-dashed border-navy-200 bg-white p-5 text-muted">
      <Info className="mt-0.5 size-5 shrink-0 text-navy-600" /> {children}
    </p>
  );
}

export default async function VenturePage({ params }: Props) {
  const v = getVenture((await params).slug);
  if (!v) notFound();

  const wa = whatsappLink(ventureWhatsappMessage(v.name));
  const pin = mapsPinUrl(v.pin);
  const plots = v.availablePlots?.numbers ?? [];
  const others = ventures.filter((o) => o.slug !== v.slug).slice(0, 3);
  const toc = [
    ["overview", "Overview"],
    ["location", "Location"],
    ["plots", "Plots"],
    ["layout", "Layout"],
    ["photos", "Photos"],
    ["amenities", "Amenities"],
    ["documents", "Documents"],
    ["enquire", "Enquire"],
  ];

  const facts: { Icon: typeof Info; label: string; value: string }[] = [
    { Icon: MapPin, label: "Location", value: v.location },
    { Icon: Layers, label: "Availability", value: plots.length ? `Plots ${plots.join(", ")}` : v.statusLabel },
    { Icon: Tag, label: "Pricing", value: "On request" },
    { Icon: ShieldCheck, label: "Approval", value: v.approval?.label ?? "Details on request" },
  ];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: v.name,
    description: v.summary,
    address: { "@type": "PostalAddress", addressLocality: v.area, addressRegion: "Andhra Pradesh", addressCountry: "IN" },
    ...(v.cover ? { image: `${site.url}${v.cover.src}` } : {}),
  };

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy-950 pb-16 pt-12 text-white sm:pt-16">
        <div className="bg-blueprint absolute inset-0 -z-10 opacity-70" aria-hidden />
        <div className="absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-royal-500/25 blur-3xl" aria-hidden />
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-navy-100/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="size-3.5" />
            <Link href="/ventures" className="hover:text-white">Our Ventures</Link>
            <ChevronRight className="size-3.5" />
            <span className="text-white" aria-current="page">{v.name}</span>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-gold-500 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-navy-950">{v.badge}</span>
                <StatusPill status={v.status} label={v.statusLabel} />
              </div>
              <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">{v.name}</h1>
              <p className="mt-4 flex items-center gap-2 text-lg text-navy-100/85">
                <MapPin className="size-5 text-gold-400" /> {v.location}
              </p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-navy-100/75">{v.summary}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={wa ?? "#enquire"} {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="btn-whatsapp px-6 py-3.5">
                  <WhatsAppIcon className="size-5" /> WhatsApp Enquiry
                </a>
                <a href="#enquire" className="btn-gold px-6 py-3.5">Enquire Now</a>
                {pin && (
                  <a href={pin} target="_blank" rel="noopener noreferrer" className="btn-outline-light px-6 py-3.5">
                    <MapIcon className="size-4" /> Google Maps
                  </a>
                )}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-gold-400/50 via-transparent to-royal-500/40 blur-[2px]" aria-hidden />
              {v.cover ? (
                <ViewerTrigger
                  images={[v.cover, ...[...v.photos, ...v.layouts].filter((x) => x.src !== v.cover!.src)]}
                  label={`View ${v.name} images`}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] bg-[#f4f2ec] shadow-lift"
                >
                  <VentureCover venture={v} sizes="(min-width:1024px) 46vw, 92vw" priority />
                </ViewerTrigger>
              ) : (
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-lift">
                  <VentureCover venture={v} sizes="46vw" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Facts bar */}
      <div className="relative z-10 -mt-px bg-navy-950 pb-10">
        <div className="container-x">
          <dl className="grid gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(({ Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 bg-navy-900 p-5">
                <Icon className="mt-0.5 size-5 shrink-0 text-gold-400" />
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-navy-100/60">{label}</dt>
                  <dd className="mt-1 font-semibold text-white">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Sticky in-page nav */}
      <div className="sticky top-[76px] z-30 border-b border-line bg-paper/90 backdrop-blur">
        <nav aria-label="Project sections" className="container-x flex gap-1 overflow-x-auto py-2">
          {toc.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold text-navy-800 transition hover:bg-navy-900 hover:text-white">
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="container-x grid gap-16 py-16 sm:py-20 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-20 lg:col-span-8">
          <Section id="overview" eyebrow="Project overview" title="About this venture" Icon={Building2}>
            <div className="space-y-4 text-lg leading-relaxed text-muted">
              {v.overview.map((p) => <p key={p}>{p}</p>)}
            </div>
          </Section>

          <Section id="location" eyebrow="Location & connectivity" title="Where it is" Icon={Navigation}>
            {v.connectivity.length > 0 && (
              <ul className="grid gap-3 sm:grid-cols-2">
                {v.connectivity.map((c) => (
                  <li key={c} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-line">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-gold-600" /> <span className="text-navy-950">{c}</span>
                  </li>
                ))}
              </ul>
            )}
            {v.brochureFacts && (
              <div className="mt-6 rounded-2xl bg-navy-50/60 p-5 ring-1 ring-navy-100">
                <p className="text-sm font-bold uppercase tracking-wider text-navy-800">{v.brochureFacts.heading}</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {v.brochureFacts.items.map((x) => (
                    <li key={x} className="flex gap-2 text-[15px] text-navy-950">
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-navy-600" /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-line">
              <div className="relative aspect-[16/9]">
                <iframe title={`Map of the ${v.area} area`} src={mapsEmbedUrl(v.areaMapQuery)} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
              <div className="flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">
                  {pin ? "Exact site location available." : `Map shows the ${v.area} area. The exact site pin is shared when you book a visit.`}
                </p>
                <a href={pin ?? mapsDirectionsUrl(v.areaMapQuery)} target="_blank" rel="noopener noreferrer" className="btn-navy px-4 py-2.5">
                  <Navigation className="size-4" /> {pin ? "Open in Google Maps" : "Directions to area"}
                </a>
              </div>
            </div>
          </Section>

          <Section id="plots" eyebrow="Plots" title="Available plots & dimensions" Icon={Ruler}>
            {plots.length > 0 ? (
              <>
                <ul className="flex flex-wrap gap-3">
                  {plots.map((p) => (
                    <li key={p}>
                      <a
                        href={whatsappLink(ventureWhatsappMessage(v.name, p)) ?? "#enquire"}
                        {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group flex size-20 flex-col items-center justify-center rounded-2xl bg-gold-300/40 ring-2 ring-gold-500 transition hover:-translate-y-0.5 hover:bg-gold-400"
                        aria-label={`Enquire about plot ${p}`}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-wider text-navy-800">Plot</span>
                        <span className="font-display text-3xl font-semibold text-navy-950">{p}</span>
                      </a>
                    </li>
                  ))}
                </ul>
                {v.availablePlots?.note && <p className="mt-4 text-sm text-muted">{v.availablePlots.note} Tap a plot to enquire.</p>}
              </>
            ) : (
              <PendingNote>{v.availablePlots?.note ?? "Contact our team for the current list of available plots."}</PendingNote>
            )}
            {v.plotDimensions && (
              <div className="mt-6 flex gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
                <Ruler className="mt-0.5 size-5 shrink-0 text-gold-600" />
                <p className="text-navy-950">{v.plotDimensions}</p>
              </div>
            )}
          </Section>

          <Section id="layout" eyebrow="Project layout" title="Layout plan" Icon={MapIcon}>
            {v.layouts.length ? (
              <LayoutExplorer layouts={v.layouts} />
            ) : (
              <PendingNote>The layout plan for this venture will be published once verified. Request it through the enquiry form.</PendingNote>
            )}
          </Section>

          <Section id="photos" eyebrow="Site photographs" title="On site" Icon={Building2}>
            {v.photos.length ? (
              <ImageGrid images={v.photos} label="Site photo" />
            ) : (
              <PendingNote>Site photographs are coming soon. Ask us to arrange a site visit.</PendingNote>
            )}
            {v.brochures && v.brochures.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-800">Brochure</p>
                <ImageGrid images={v.brochures} label="Brochure" />
              </div>
            )}
          </Section>

          <Section id="amenities" eyebrow="Amenities & infrastructure" title="What's in the layout" Icon={Trees}>
            {v.amenities?.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {v.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-line">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                      <CircleCheck className="size-5" />
                    </span>
                    <span className="font-medium text-navy-950">{a}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <PendingNote>Amenity details will be listed once confirmed.</PendingNote>
            )}
            {v.amenityPhotos && v.amenityPhotos.length > 0 && (
              <div className="mt-6">
                <ImageGrid images={v.amenityPhotos} label="Amenity photo" />
              </div>
            )}
          </Section>

          <Section id="documents" eyebrow="Documentation" title="Approvals & documents" Icon={FileText}>
            {v.approval && (
              <div className="mb-6 flex gap-4 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
                <ShieldCheck className="mt-0.5 size-6 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold text-emerald-900">{v.approval.label}</p>
                  <p className="mt-1 text-[15px] text-emerald-900/80">{v.approval.note}</p>
                </div>
              </div>
            )}
            {v.documents.length ? (
              <ImageGrid images={v.documents} label="Document" />
            ) : (
              <PendingNote>Approval documents for this venture are available on request. We only list approvals here once we hold the supporting document.</PendingNote>
            )}
          </Section>
        </div>

        {/* Sticky side card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-32 space-y-5">
            <div className="overflow-hidden rounded-3xl bg-navy-950 p-6 text-white shadow-lift">
              <p className="eyebrow">Interested?</p>
              <p className="mt-3 font-display text-2xl">Get pricing & availability for {v.name}</p>
              <p className="mt-2 text-sm text-navy-100/70">Our team replies with current availability, pricing and site-visit timings.</p>
              <div className="mt-6 flex flex-col gap-3">
                <a href={wa ?? "#enquire"} {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="btn-whatsapp py-3">
                  <WhatsAppIcon className="size-5" /> WhatsApp Enquiry
                </a>
                <a href="#enquire" className="btn-gold py-3">Send an enquiry <ArrowRight className="size-4" /></a>
              </div>
            </div>
            <Link href="/ventures" className="btn-outline w-full py-3">
              <ArrowLeft className="size-4" /> All ventures
            </Link>
          </div>
        </aside>
      </div>

      <EnquirySection defaultVenture={v.name} title={`Enquire about ${v.name}`} />

      {/* Other ventures */}
      <section className="bg-paper py-20">
        <div className="container-x">
          <h2 className="text-3xl font-semibold text-navy-950">Explore other ventures</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {others.map((o: Venture) => (
              <Link key={o.slug} href={`/ventures/${o.slug}`} className="group overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition hover:-translate-y-1 hover:shadow-lift">
                <span className="relative block aspect-[16/10] overflow-hidden bg-[#f4f2ec]">
                  <VentureCover venture={o} sizes="(min-width:768px) 33vw, 100vw" />
                </span>
                <span className="block p-5">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-600">{o.badge}</span>
                  <span className="mt-1 block font-display text-xl font-semibold text-navy-950">{o.name}</span>
                  <span className="mt-1 block text-sm text-muted">{o.location}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
