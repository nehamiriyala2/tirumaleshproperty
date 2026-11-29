import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { telHref, whatsappHref } from "@/lib/format";
import { WhatsAppIcon } from "../BrandIcons";
import Reveal from "../Reveal";
import Ornament from "./Ornament";

/** Call-to-action band placed at the end of pages. */
export default async function CtaBand({ settings, title, text }: { settings: SettingsDTO; title?: string; text?: string }) {
  const { t } = await getT();
  const wa = whatsappHref(settings.whatsapp, settings.whatsappMessage);
  const tel = telHref(settings.phone);
  return (
    <section className="bg-ivory py-20">
      <div className="container-x">
        <Reveal className="frame-classic relative overflow-hidden rounded-[2rem] bg-sand-100 px-6 py-14 text-center ring-1 ring-sand-300 sm:px-12">
          <p className="eyebrow justify-center">{t("home.cta.eyebrow")}</p>
          <h2 className="mt-4 text-3xl font-semibold text-navy-950 sm:text-4xl">{title ?? t("home.cta.title")}</h2>
          <Ornament className="mx-auto mt-5 max-w-xs" />
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">{text ?? t("home.cta.text")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact#enquire" className="btn-navy px-7 py-3.5">
              {t("cta.sendEnquiry")} <ArrowRight className="size-4" aria-hidden />
            </Link>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp px-7 py-3.5">
                <WhatsAppIcon className="size-4" /> {t("cta.whatsapp")}
              </a>
            )}
            {tel && (
              <a href={tel} className="btn-outline px-7 py-3.5">
                <Phone className="size-4" aria-hidden /> {settings.phone}
              </a>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
