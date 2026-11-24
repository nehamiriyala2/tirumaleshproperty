import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import Ornament from "./Ornament";
import { AnimatedWords, FadeUp } from "./AnimatedHeading";

/** Classic framed banner used at the top of every inner page. Animates in on each visit. */
export default function PageHero({
  eyebrow,
  title,
  children,
  crumbs,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  crumbs: { label: string; href?: string }[];
}) {
  const words = title.split(" ").length;
  const afterTitle = 350 + words * 80;

  return (
    <section className="relative isolate overflow-hidden bg-navy-950 py-16 text-white sm:py-20">
      <div className="bg-blueprint absolute inset-0 -z-10 opacity-70" aria-hidden />
      <div className="absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-royal-500/25 blur-3xl" aria-hidden />
      <div className="absolute -bottom-40 -left-24 -z-10 size-[420px] rounded-full bg-gold-500/10 blur-3xl" aria-hidden />

      <div className="container-x">
        <div className="frame-classic frame-in rounded-[1.5rem] border border-white/10 bg-white/[0.03] px-6 py-12 text-center sm:px-12 sm:py-14">
          <FadeUp as="nav" delay={100} className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-navy-100/70">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5" />}
                {c.href ? (
                  <Link href={c.href} className="hover:text-gold-300">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-gold-300" aria-current="page">
                    {c.label}
                  </span>
                )}
              </span>
            ))}
          </FadeUp>
          <FadeUp as="p" delay={220} className="eyebrow mt-6 justify-center text-gold-400">
            {eyebrow}
          </FadeUp>
          <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl" aria-label={title}>
            <span aria-hidden>
              <AnimatedWords text={title} startDelay={350} step={80} />
            </span>
          </h1>
          <div className="draw-in mx-auto mt-6 max-w-sm" style={{ "--d": `${afterTitle}ms` } as CSSProperties}>
            <Ornament />
          </div>
          {children && (
            <FadeUp delay={afterTitle + 150} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-navy-100/80">
              {children}
            </FadeUp>
          )}
        </div>
      </div>
    </section>
  );
}
