import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { telHref } from "@/lib/format";
import CountUp from "./CountUp";
import { AnimatedWords, FadeUp } from "../classic/AnimatedHeading";

type Stats = { ventures: number; locations: number; tuda: number; happyBuyers: number | null };

/** Splits "Your Dream Plot. Your Future Investment." into two lines for the gold accent. */
function splitTitle(title: string): [string, string] {
  const m = title.match(/^(.+?[.!?])\s+(.+)$/);
  return m ? [m[1], m[2]] : [title, ""];
}

export default async function Hero({ settings: s, stats }: { settings: SettingsDTO; stats: Stats }) {
  const { t } = await getT();
  const [line1, line2] = splitTitle(s.heroTitle);
  const tel = telHref(s.phone);
  const items = [
    { value: stats.ventures, label: t("home.stats.ventures") },
    { value: stats.locations, label: t("home.stats.locations") },
    { value: stats.tuda, label: t("home.stats.tuda") },
    ...(stats.happyBuyers ? [{ value: stats.happyBuyers, label: t("home.stats.buyers") }] : []),
  ];

  return (
    <section className="relative isolate overflow-hidden bg-navy-950 pt-12 text-white sm:pt-20 lg:pt-24">
      {s.heroImage && (
        <Image src={s.heroImage.src} alt="" fill priority sizes="100vw" quality={75} className="-z-20 object-cover opacity-25" />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/75" />
      <div className="bg-blueprint absolute inset-0 -z-10 opacity-70" aria-hidden />
      <div className="absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-royal-500/25 blur-3xl" aria-hidden />

      <div className="container-x grid items-center gap-14 pb-20 lg:grid-cols-12 lg:gap-10 lg:pb-28">
        <div className="lg:col-span-6">
          <FadeUp
            as="p"
            delay={100}
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-300"
          >
            <MapPin className="size-3.5" aria-hidden /> Tirupati · Renigunta · Srikalahasti
          </FadeUp>
          <h1 className="mt-6 text-[2.5rem] font-semibold leading-[1.06] sm:text-6xl xl:text-[4.1rem]" aria-label={s.heroTitle}>
            <span aria-hidden>
              <AnimatedWords text={line1} startDelay={250} step={90} />
              {line2 && (
                <span className="block">
                  <AnimatedWords
                    text={line2}
                    startDelay={560}
                    step={90}
                    wordClassName="bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 bg-clip-text text-transparent"
                  />
                </span>
              )}
            </span>
          </h1>
          {s.heroSubtitle && (
            <FadeUp as="p" delay={850} className="mt-6 max-w-xl text-lg leading-relaxed text-navy-100/90">
              {s.heroSubtitle}
            </FadeUp>
          )}

          <FadeUp delay={1000} className="mt-9 flex flex-wrap gap-3">
            <Link href="/ventures" className="btn-gold px-6 py-3.5 text-[15px]">
              {t("cta.explore")} <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/contact#enquire" className="btn-outline-light px-6 py-3.5 text-[15px]">
              {t("cta.bookVisit")}
            </Link>
            {tel && (
              <a href={tel} className="btn-outline-light px-6 py-3.5 text-[15px]">
                <Phone className="size-4" aria-hidden /> {s.phone}
              </a>
            )}
          </FadeUp>

          <dl
            className={`fade-up mt-12 grid max-w-xl [--d:1150ms] ${items.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur`}
          >
            {items.map((x) => (
              <div key={x.label} className="flex flex-col-reverse px-4 py-4 sm:px-5">
                <dt className="text-xs font-medium uppercase leading-snug tracking-wider text-navy-100/75">{x.label}</dt>
                <dd className="font-display text-3xl font-semibold text-gold-400 sm:text-4xl">
                  <CountUp to={x.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {s.heroImage && (
          <div className="relative lg:col-span-6">
            <div className="fade-up relative mx-auto max-w-xl [--d:450ms] lg:ml-auto lg:mr-0">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-gold-400/60 via-gold-500/10 to-royal-500/40 opacity-80 blur-[2px]" aria-hidden />
              <div className="frame-classic relative overflow-hidden rounded-[1.75rem] border border-white/15 shadow-[0_40px_80px_-30px_rgb(0_0_0_/_0.8)]">
                <Image
                  src={s.heroImage.src}
                  width={s.heroImage.width}
                  height={s.heroImage.height}
                  alt={`${s.companyName}`}
                  priority
                  sizes="(min-width:1024px) 46vw, 92vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="animate-float-slow absolute -bottom-6 -left-3 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-navy-950 shadow-lift sm:-left-8">
                <span className="flex size-11 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                  <ShieldCheck className="size-6" aria-hidden />
                </span>
                <span className="text-sm font-bold leading-tight">{t("home.stats.tuda")}</span>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />
    </section>
  );
}
