"use client";

import Link from "next/link";
import { MessageSquareText, Phone } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { telHref, whatsappHref } from "@/lib/format";
import { useT } from "@/lib/i18n/client";
import { WhatsAppIcon } from "../BrandIcons";

/** Sticky Call / WhatsApp / Enquire bar on phones, floating WhatsApp button on larger screens. */
export default function FloatingActions({ settings }: { settings: SettingsDTO }) {
  const { t } = useT();
  const tel = telHref(settings.phone);
  const wa = whatsappHref(settings.whatsapp, settings.whatsappMessage);

  return (
    <>
      <nav
        aria-label="Quick contact"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-navy-900/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgb(6_22_58_/_0.35)] backdrop-blur lg:hidden"
      >
        {tel ? (
          <a href={tel} className="flex flex-col items-center gap-0.5 py-2.5 text-xs font-bold text-navy-900">
            <Phone className="size-5" aria-hidden /> {t("cta.call")}
          </a>
        ) : (
          <span />
        )}
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-0.5 bg-[#1faa55] py-2.5 text-xs font-bold text-white"
          >
            <WhatsAppIcon className="size-5" /> {t("cta.whatsapp")}
          </a>
        ) : (
          <span />
        )}
        <Link href="/contact#enquire" className="flex flex-col items-center gap-0.5 bg-gold-500 py-2.5 text-xs font-bold text-navy-950">
          <MessageSquareText className="size-5" aria-hidden /> {t("cta.enquire")}
        </Link>
      </nav>

      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("cta.chat")}
          className="group fixed bottom-7 right-7 z-40 hidden items-center gap-3 lg:flex"
        >
          <span className="pointer-events-none translate-x-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-950 opacity-0 shadow-card transition duration-300 group-hover:translate-x-0 group-hover:opacity-100">
            {t("cta.chat")}
          </span>
          <span className="animate-pulse-ring flex size-14 items-center justify-center rounded-full bg-[#1faa55] text-white shadow-lift transition group-hover:scale-105">
            <WhatsAppIcon className="size-7" />
          </span>
        </a>
      )}
    </>
  );
}
