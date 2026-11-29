import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import Reveal from "../Reveal";

export const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export default async function About({ settings: s, teaser = false }: { settings: SettingsDTO; teaser?: boolean }) {
  const { t } = await getT();
  const paras = paragraphs(s.aboutText);
  const shown = teaser ? paras.slice(0, 1) : paras;
  const image = s.heroImage;

  return (
    <section id="about" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div className={`container-x grid items-center gap-14 lg:gap-20 ${image ? "lg:grid-cols-2" : ""}`}>
        {image && (
          <Reveal className="relative order-2 lg:order-1">
            <div className="frame-classic relative overflow-hidden rounded-[2rem] shadow-lift">
              <Image src={image.src} width={image.width} height={image.height} alt={`${s.companyName}`} sizes="(min-width:1024px) 46vw, 92vw" className="w-full" />
            </div>
            <div className="absolute -bottom-8 right-4 rounded-2xl bg-white p-4 shadow-lift ring-1 ring-line sm:right-8">
              <Image src={s.logo.src} width={s.logo.width} height={s.logo.height} alt={`${s.companyName} logo`} sizes="160px" className="h-16 w-auto sm:h-20" />
            </div>
            <div className="absolute -left-6 -top-6 -z-10 size-40 rounded-3xl bg-gold-300/40" aria-hidden />
          </Reveal>
        )}

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow">{t("home.about.eyebrow")}</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-navy-950 sm:text-4xl lg:text-[2.75rem]">
              {t("home.about.title1")} <span className="text-gold-600">{t("home.about.title2")}</span>
            </h2>
          </Reveal>
          {shown.length > 0 && (
            <Reveal delay={100}>
              {shown.map((p, i) => (
                <p key={i} className={`${i === 0 ? "mt-6 text-lg" : "mt-4"} leading-relaxed text-muted`}>
                  {p}
                </p>
              ))}
            </Reveal>
          )}
          <Reveal delay={180}>
            <ul className="mt-8 space-y-3">
              {(["about.c1", "about.c2", "about.c3", "about.c4"] as const).map((k) => (
                <li key={k} className="flex gap-3 text-navy-950">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-gold-400">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  {t(k)}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={260}>
            <Link href={teaser ? "/about" : "/ventures"} className="btn-navy mt-10 px-6 py-3.5">
              {teaser ? t("cta.readMore") : t("cta.explore")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
