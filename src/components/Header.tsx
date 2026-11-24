"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone, MapPin } from "lucide-react";
import { nav, site } from "@/data/site";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./BrandIcons";
import Logo from "./Logo";

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const tel = telLink();
  const wa = whatsappLink();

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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Gold utility bar */}
      <div className="hidden bg-gold-500 text-navy-950 sm:block">
        <div className="container-x flex h-9 items-center justify-between text-[12.5px] font-semibold">
          <p className="flex items-center gap-2 font-display italic tracking-wide">
            <MapPin className="size-3.5" /> Residential open plots · Tirupati · Renigunta · Srikalahasti
          </p>
          <div className="flex items-center gap-5">
            {tel && (
              <a href={tel} className="flex items-center gap-1.5 hover:underline">
                <Phone className="size-3.5" /> {site.contact.phone}
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:underline">
                <WhatsAppIcon className="size-3.5" /> WhatsApp
              </a>
            )}
            {!tel && !wa && (
              <Link href="/contact" className="hover:underline">
                Book a site visit →
              </Link>
            )}
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 bg-ivory/95 backdrop-blur-md transition-shadow duration-500 ${
          scrolled ? "shadow-[0_12px_30px_-18px_rgb(11_37_96_/_0.45)]" : ""
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Logo size="md" plain priority />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center">
              {nav.map((n) => {
                const active = isActive(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex flex-col items-center px-4 py-2 text-[13px] font-bold uppercase tracking-[0.12em] transition ${
                        active ? "text-navy-950" : "text-navy-800/75 hover:text-navy-950"
                      }`}
                    >
                      {n.label}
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
            <Link href="/contact" className="btn-gold hidden px-5 py-2.5 sm:inline-flex">
              Enquire Now
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex size-11 items-center justify-center rounded-full border border-navy-900/20 text-navy-900 transition hover:border-gold-500 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Classic double gold rule */}
        <div aria-hidden className="space-y-[3px]">
          <div className="h-px bg-gradient-to-r from-transparent via-gold-500 to-transparent" />
          <div className="h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        </div>

        <div id="mobile-nav" hidden={!open} className="h-[calc(100dvh-76px)] overflow-y-auto bg-ivory lg:hidden">
          <nav aria-label="Mobile" className="container-x py-6">
            <ul className="divide-y divide-sand-200">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    className={`flex items-center justify-between py-4 font-display text-2xl transition ${
                      isActive(n.href) ? "text-gold-600" : "text-navy-950 hover:text-gold-600"
                    }`}
                  >
                    {n.label}
                    {isActive(n.href) && <span className="size-2 rotate-45 bg-gold-500" />}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/contact" className="btn-gold mt-8 w-full py-3.5 text-base">
              Enquire Now
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
