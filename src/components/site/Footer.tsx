import Link from "next/link";
import { ChevronRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import type { SettingsDTO } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { telHref, whatsappHref } from "@/lib/format";
import Logo from "../Logo";
import Ornament from "../classic/Ornament";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "../BrandIcons";
import { NAV } from "./nav";

const iconBtn =
  "flex size-10 items-center justify-center rounded-full border border-bronze/30 text-navy-900 transition hover:border-gold-500 hover:bg-gold-500";
const heading = "font-display text-lg font-semibold italic text-navy-950";

export default async function Footer({
  settings: s,
  ventures,
}: {
  settings: SettingsDTO;
  ventures: { slug: string; name: string }[];
}) {
  const { t } = await getT();
  const wa = whatsappHref(s.whatsapp, s.whatsappMessage);
  const tel = telHref(s.phone);
  const socials = [
    { href: s.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: s.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: s.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((x): x is typeof x & { href: string } => !!x.href);

  return (
    <footer className="relative bg-sand-100 pb-16 text-navy-900/80 lg:pb-0">
      <div aria-hidden className="space-y-[3px] bg-ivory pt-1">
        <div className="h-[2px] bg-gold-500" />
        <div className="h-px bg-gold-500/50" />
      </div>

      <div className="container-x relative pt-16">
        <div className="flex flex-col items-center text-center">
          <Logo logo={s.logo} name={s.companyName} size="lg" plain />
          {s.tagline && <p className="mt-5 max-w-xl font-display text-lg italic leading-relaxed text-navy-900">&ldquo;{s.tagline}&rdquo;</p>}
          <Ornament className="mt-6 w-full max-w-md" />
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className={heading}>
              {t("footer.about")} {s.companyName}
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed">{t("footer.aboutText")}</p>
            {(socials.length > 0 || wa) && (
              <div className="mt-6 flex gap-3">
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className={iconBtn}>
                    <WhatsAppIcon className="size-5" />
                  </a>
                )}
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={iconBtn}>
                    <Icon className="size-5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <nav aria-label={t("footer.quickLinks")} className="lg:col-span-2">
            <h2 className={heading}>{t("footer.quickLinks")}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="group inline-flex items-center gap-1 transition hover:text-navy-950">
                    <ChevronRight className="size-3.5 text-gold-600 transition group-hover:translate-x-0.5" aria-hidden />
                    {t(n.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("footer.ventures")} className="lg:col-span-3">
            <h2 className={heading}>{t("footer.ventures")}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {ventures.map((v) => (
                <li key={v.slug}>
                  <Link href={`/ventures/${v.slug}`} className="group inline-flex items-center gap-1 transition hover:text-navy-950">
                    <ChevronRight className="size-3.5 text-gold-600 transition group-hover:translate-x-0.5" aria-hidden />
                    {v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className={heading}>{t("footer.contact")}</h2>
            <ul className="mt-4 space-y-4 text-[15px]">
              {s.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden />
                  <span className="whitespace-pre-line">{s.address}</span>
                </li>
              )}
              {tel && (
                <li>
                  <a href={tel} className="flex gap-3 hover:text-navy-950">
                    <Phone className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden />
                    {s.phone}
                  </a>
                </li>
              )}
              {s.email && (
                <li>
                  <a href={`mailto:${s.email}`} className="flex gap-3 break-all hover:text-navy-950">
                    <Mail className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden />
                    {s.email}
                  </a>
                </li>
              )}
              {s.officeHours && (
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-5 shrink-0 text-gold-600" aria-hidden />
                  {s.officeHours}
                </li>
              )}
              <li>
                <Link href="/contact#enquire" className="btn-navy mt-1 px-5 py-2.5">
                  {t("cta.enquire")}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="relative border-t border-sand-300/70 bg-sand-200/70">
        <div className="container-x flex flex-col gap-3 py-5 text-sm text-navy-900/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {s.companyName}. {t("footer.rights")}
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-navy-950">
              {t("footer.privacy")}
            </Link>
            <Link href="/terms" className="hover:text-navy-950">
              {t("footer.terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
