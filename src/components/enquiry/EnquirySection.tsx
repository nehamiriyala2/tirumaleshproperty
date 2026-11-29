import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { telHref, whatsappHref } from "@/lib/format";
import { WhatsAppIcon } from "../BrandIcons";
import Reveal from "../Reveal";
import EnquiryForm, { type VentureOption } from "./EnquiryForm";

export default async function EnquirySection({
  settings: s,
  ventures,
  fixedVenture,
  title,
}: {
  settings: SettingsDTO;
  ventures: VentureOption[];
  fixedVenture?: VentureOption;
  title?: string;
}) {
  const { t } = await getT();
  const tel = telHref(s.phone);
  const wa = whatsappHref(s.whatsapp, fixedVenture ? `Hello ${s.companyName}, I am interested in ${fixedVenture.name}. Please share details and availability.` : s.whatsappMessage);
  const rows = [
    tel && { Icon: Phone, label: t("contact.callUs"), value: s.phone!, href: tel },
    wa && { Icon: WhatsAppIcon, label: "WhatsApp", value: t("contact.whatsappText"), href: wa },
    s.email && { Icon: Mail, label: t("contact.email"), value: s.email, href: `mailto:${s.email}` },
    s.address && { Icon: MapPin, label: t("contact.office"), value: s.address },
    s.officeHours && { Icon: Clock, label: t("contact.hours"), value: s.officeHours },
  ].filter(Boolean) as { Icon: React.ComponentType<{ className?: string }>; label: string; value: string; href?: string }[];

  return (
    <section id="enquire" className="relative scroll-mt-24 overflow-hidden bg-navy-950 py-20 sm:py-24" aria-labelledby="enquire-title">
      <div className="bg-blueprint absolute inset-0 opacity-70" aria-hidden />
      <div className="absolute -right-32 bottom-0 size-[460px] rounded-full bg-gold-500/10 blur-3xl" aria-hidden />
      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">{t("cta.enquire")}</p>
          <h2 id="enquire-title" className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-[2.6rem]">
            {title ?? t("enquiry.title")}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-navy-100/85">{t("enquiry.text")}</p>

          {rows.length > 0 && (
            <ul className="mt-10 space-y-4">
              {rows.map(({ Icon, label, value, href }) => {
                const inner = (
                  <>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-gold-400 ring-1 ring-white/10">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-navy-100/60">{label}</span>
                      <span className="block break-words text-white">{value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="flex items-center gap-4 transition hover:opacity-80"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="flex items-center gap-4">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>

        <Reveal className="lg:col-span-7" delay={120}>
          <div className="rounded-[1.75rem] bg-gradient-to-br from-gold-400/70 via-white/10 to-royal-500/40 p-px shadow-[0_40px_80px_-30px_rgb(0_0_0_/_0.8)]">
            <EnquiryForm
              ventures={ventures}
              fixedVenture={fixedVenture}
              phone={s.phone}
              whatsapp={s.whatsapp}
              companyName={s.companyName}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
