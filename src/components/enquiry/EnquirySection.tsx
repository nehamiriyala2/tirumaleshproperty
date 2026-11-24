import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/data/site";
import { ventures } from "@/data/ventures";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../BrandIcons";
import Reveal from "../Reveal";
import EnquiryForm from "./EnquiryForm";

export default function EnquirySection({ defaultVenture, title }: { defaultVenture?: string; title?: string }) {
  const c = site.contact;
  const tel = telLink();
  const wa = whatsappLink();
  const rows = [
    tel && { Icon: Phone, label: "Call us", value: c.phone, href: tel },
    wa && { Icon: WhatsAppIcon, label: "WhatsApp", value: "Chat with our team", href: wa },
    c.email && { Icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    c.address && { Icon: MapPin, label: "Office", value: c.address },
    c.officeHours && { Icon: Clock, label: "Hours", value: c.officeHours },
  ].filter(Boolean) as { Icon: React.ComponentType<{ className?: string }>; label: string; value: string; href?: string }[];

  return (
    <section id="enquire" className="relative overflow-hidden bg-navy-950 py-20 sm:py-28">
      <div className="bg-blueprint absolute inset-0 opacity-70" aria-hidden />
      <div className="absolute -right-32 bottom-0 size-[460px] rounded-full bg-gold-500/10 blur-3xl" aria-hidden />
      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">Enquire Now</p>
          <h2 className="mt-4 text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
            {title ?? (
              <>
                Find the right plot <span className="text-gold-400">for you</span>
              </>
            )}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-navy-100/80">
            Share a few details and our team will get back to you with pricing, current availability and a convenient
            time for a site visit.
          </p>

          {rows.length > 0 && (
            <ul className="mt-10 space-y-4">
              {rows.map(({ Icon, label, value, href }) => {
                const inner = (
                  <>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-gold-400 ring-1 ring-white/10">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-navy-100/50">{label}</span>
                      <span className="block text-white">{value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex items-center gap-4 transition hover:opacity-80">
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
            <EnquiryForm ventureNames={ventures.map((v) => v.name)} defaultVenture={defaultVenture} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
