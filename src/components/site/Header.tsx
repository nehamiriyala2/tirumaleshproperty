"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MapPin, Menu, Phone, X } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { useT } from "@/lib/i18n/client";
import { telHref, whatsappHref } from "@/lib/format";
import { WhatsAppIcon } from "../BrandIcons";
import Logo from "../Logo";
import LangToggle from "./LangToggle";
import { NAV } from "./nav";


export default function Header({ settings }: { settings: SettingsDTO }) {
  const { t } = useT();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const tel = telHref(settings.phone);
  const wa = whatsappHref(settings.whatsapp, settings.whatsappMessage);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="hidden bg-gold-500 text-navy-950 sm:block">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-[12.5px] font-semibold">
          <p className="flex min-w-0 items-center gap-2 truncate font-display italic tracking-wide">
            <MapPin className="size-3.5 shrink-0" aria-hidden /> {settings.tagline ?? settings.companyName}
          </p>
          <div className="flex shrink-0 items-center gap-5">
            {tel && (
              <a href={tel} className="flex items-center gap-1.5 hover:underline">
                <Phone className="size-3.5" aria-hidden /> {settings.phone}
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline">
                <WhatsAppIcon className="size-3.5" /> {t("cta.whatsapp")}
              </a>
            )}
            <LangToggle className="border-navy-950/25 py-0.5 hover:bg-navy-950 hover:text-gold-300" />
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 bg-ivory/95 backdrop-blur-md transition-shadow duration-500 ${
          scrolled ? "shadow-[0_12px_30px_-18px_rgb(11_37_96_/_0.45)]" : ""
        }`}
      >
        <div className="container-x flex h-[68px] items-center justify-between gap-3 sm:h-[72px]">
          <Logo logo={settings.logo} name={settings.companyName} size="md" plain priority />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center">
              {NAV.map((n) => {
                const active = isActive(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex flex-col items-center px-3 py-2 text-[13px] font-bold uppercase tracking-[0.1em] transition xl:px-4 ${
                        active ? "text-navy-950" : "text-navy-800/75 hover:text-navy-950"
                      }`}
                    >
                      {t(n.key)}
                      <span
                        className={`absolute -bottom-0.5 flex items-center gap-1 transition-all duration-300 ${
                          active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                        }`}
                        aria-hidden
                      >
                        <span className="h-px w-4 bg-gold-500" />
                        <span className="size-1.5 rotate-45 bg-gold-500" />
                        <span className="h-px w-4 bg-gold-500" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle className="border-navy-900/20 text-navy-900 hover:border-gold-500 sm:hidden" />
            <Link href="/contact#enquire" className="btn-gold hidden px-5 py-2.5 sm:inline-flex">
              {t("cta.enquire")}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t("nav.close") : t("nav.menu")}
              className="inline-flex size-11 items-center justify-center rounded-full border border-navy-900/20 text-navy-900 transition hover:border-gold-500 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <div aria-hidden className="space-y-[3px]">
          <div className="h-px bg-gradient-to-r from-transparent via-gold-500 to-transparent" />
          <div className="h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        </div>

        <div id="mobile-nav" hidden={!open} className="h-[calc(100dvh-72px)] overflow-y-auto bg-ivory lg:hidden">
          <nav aria-label="Mobile" className="container-x py-6">
            <ul className="divide-y divide-sand-200">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    className={`flex items-center justify-between py-4 font-display text-2xl transition ${
                      isActive(n.href) ? "text-gold-600" : "text-navy-950 hover:text-gold-600"
                    }`}
                  >
                    {t(n.key)}
                    {isActive(n.href) && <span className="size-2 rotate-45 bg-gold-500" aria-hidden />}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/contact#enquire" className="btn-gold mt-8 w-full py-3.5 text-base">
              {t("cta.enquire")}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
