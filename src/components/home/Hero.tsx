import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LayoutGrid, MapPin, Phone, ShieldCheck } from "lucide-react";
import { site } from "@/data/site";
import { areas, ventures } from "@/data/ventures";
import CountUp from "./CountUp";
import { AnimatedWords, FadeUp } from "../classic/AnimatedHeading";

/* Stats are derived from the venture data, so they always match what the site lists. */
const ventureCount = new Set(ventures.map((v) => v.badge).filter((b) => b.startsWith("Venture"))).size;
const stats = [
  { value: ventureCount, label: "Ventures" },
  { value: ventures.length, label: "Projects listed" },
  { value: areas.length, label: "Locations" },
];

export default function Hero() {
  const f = site.founder;
  return (
    <section id="home" className="relative isolate overflow-hidden bg-navy-950 pt-14 text-white sm:pt-20 lg:pt-24">
      {/* Backdrop: the portrait's own sky & township, softened behind the content */}
      <Image
        src={f.image.src}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 scale-110 object-cover object-[50%_80%] opacity-30 blur-md"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-900/70" />
      <div className="bg-blueprint absolute inset-0 -z-10 opacity-70" aria-hidden />
      <div className="absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-royal-500/25 blur-3xl" aria-hidden />
      <div className="absolute -bottom-48 left-1/4 -z-10 size-[420px] rounded-full bg-gold-500/10 blur-3xl" aria-hidden />

      <div className="container-x grid items-center gap-14 pb-20 lg:grid-cols-12 lg:gap-10 lg:pb-28">
        <div className="lg:col-span-6 xl:col-span-6">
          <FadeUp as="p" delay={100} className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
            <MapPin className="size-3.5" /> Tirupati · Renigunta · Srikalahasti
          </FadeUp>
          <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl xl:text-[4.25rem]" aria-label={site.tagline}>
            <span aria-hidden>
              <AnimatedWords text="Your Dream Plot." startDelay={250} step={90} />
              <span className="block">
                <AnimatedWords
                  text="Your Future Investment."
                  startDelay={560}
                  step={90}
                  wordClassName="bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 bg-clip-text text-transparent"
                />
              </span>
            </span>
          </h1>
          <FadeUp as="p" delay={900} className="mt-6 max-w-xl text-lg leading-relaxed text-navy-100/85">
            Discover premium residential open plots in strategically located destinations around Tirupati.
          </FadeUp>

          <FadeUp delay={1050} className="mt-9 flex flex-wrap gap-3">
            <Link href="/ventures" className="btn-gold px-6 py-3.5 text-[15px]">
              Explore Our Ventures <ArrowRight className="size-4" />
            </Link>
            <Link href="/ventures/e-city-renigunta#plots" className="btn-outline-light px-6 py-3.5 text-[15px]">
              <LayoutGrid className="size-4" /> View Available Plots
            </Link>
            <Link href="/contact" className="btn-outline-light px-6 py-3.5 text-[15px]">
              <Phone className="size-4" /> Contact Us
            </Link>
          </FadeUp>

          <dl className="fade-up mt-12 grid max-w-lg [--d:1200ms] grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse px-4 py-4 sm:px-6">
                <dt className="order-2 text-xs font-medium uppercase tracking-wider text-navy-100/60">{s.label}</dt>
                <dd className="font-display text-3xl font-semibold text-gold-400 sm:text-4xl">
                  <CountUp to={s.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:col-span-6 xl:col-span-6">
          <div className="fade-up relative mx-auto max-w-xl [--d:450ms] lg:ml-auto lg:mr-0">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-gold-400/60 via-gold-500/10 to-royal-500/40 opacity-80 blur-[2px]" aria-hidden />
            <div className="frame-classic relative overflow-hidden rounded-[1.75rem] border border-white/15 shadow-[0_40px_80px_-30px_rgb(0_0_0_/_0.8)]">
              <Image
                src={f.image.src}
                width={f.image.width}
                height={f.image.height}
                alt={f.name ? `${f.name}${f.title ? `, ${f.title}` : ""}, ${site.name}` : `${site.name} — leadership portrait`}
                priority
                sizes="(min-width:1024px) 46vw, 92vw"
                className="aspect-[4/3] w-full object-cover"
              />
              {f.name && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-5 pt-16">
                  <p className="font-display text-xl">{f.name}</p>
                  {f.title && <p className="text-sm text-gold-300">{f.title}</p>}
                </div>
              )}
            </div>

            <div className="animate-float-slow absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-navy-950 shadow-lift sm:-left-8">
              <span className="flex size-11 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                <ShieldCheck className="size-6" />
              </span>
              <span className="text-sm leading-tight">
                <span className="block font-bold">TUDA-approved layouts</span>
                <span className="text-muted">in our portfolio</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />
    </section>
  );
}
