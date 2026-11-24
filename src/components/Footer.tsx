import Link from "next/link";
import { Mail, MapPin, Phone, Clock, ChevronRight } from "lucide-react";
import { nav, site } from "@/data/site";
import { ventures } from "@/data/ventures";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import Logo from "./Logo";
import Ornament from "./classic/Ornament";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "./BrandIcons";

const iconBtn =
  "flex size-10 items-center justify-center rounded-full border border-bronze/30 text-navy-900 transition hover:border-gold-500 hover:bg-gold-500";
const heading = "font-display text-lg font-semibold italic text-navy-950";

export default function Footer() {
  const wa = whatsappLink();
  const tel = telLink();
  const c = site.contact;
  const socials = [
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((s) => s.href);
  const hasContact = c.phone || c.email || c.address || c.officeHours;

  return (
    <footer className="relative bg-sand-100 text-navy-900/80">
      {/* Classic double rule on top */}
      <div aria-hidden className="space-y-[3px] bg-ivory pt-1">
        <div className="h-[2px] bg-gold-500" />
        <div className="h-px bg-gold-500/50" />
      </div>

      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgb(138 106 31 / 0.25) 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="container-x relative pt-16">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" plain />
          <p className="mt-5 max-w-xl font-display text-lg italic leading-relaxed text-navy-900">
            &ldquo;{site.tagline}&rdquo;
          </p>
          <Ornament className="mt-6 w-full max-w-md" />
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className={heading}>About {site.shortName}</h3>
            <p className="mt-4 max-w-sm leading-relaxed">
              {site.name} offers residential open plots in carefully chosen locations around Tirupati, Renigunta,
              R. Mallavaram and Srikalahasti, with clear project information at every step.
            </p>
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

          <div className="lg:col-span-2">
            <h3 className={heading}>Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="group inline-flex items-center gap-1 transition hover:text-navy-950">
                    <ChevronRight className="size-3.5 text-gold-600 transition group-hover:translate-x-0.5" />
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className={heading}>Our Ventures</h3>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {ventures.map((v) => (
                <li key={v.slug}>
                  <Link href={`/ventures/${v.slug}`} className="group inline-flex items-center gap-1 transition hover:text-navy-950">
                    <ChevronRight className="size-3.5 text-gold-600 transition group-hover:translate-x-0.5" />
                    {v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className={heading}>Get in Touch</h3>
            <ul className="mt-4 space-y-4 text-[15px]">
              {c.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-gold-600" />
                  {c.address}
                </li>
              )}
              {tel && (
                <li>
                  <a href={tel} className="flex gap-3 hover:text-navy-950">
                    <Phone className="mt-0.5 size-5 shrink-0 text-gold-600" />
                    {c.phone}
                  </a>
                </li>
              )}
              {c.email && (
                <li>
                  <a href={`mailto:${c.email}`} className="flex gap-3 hover:text-navy-950">
                    <Mail className="mt-0.5 size-5 shrink-0 text-gold-600" />
                    {c.email}
                  </a>
                </li>
              )}
              {c.officeHours && (
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-5 shrink-0 text-gold-600" />
                  {c.officeHours}
                </li>
              )}
              {!hasContact && <li>Send us an enquiry and our team will get in touch with you.</li>}
              <li>
                <Link href="/contact" className="btn-navy mt-1 px-5 py-2.5">
                  Enquire Now
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="relative border-t border-sand-300/70 bg-sand-200/70">
        <div className="container-x flex flex-col gap-3 py-5 text-sm text-navy-900/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-navy-950">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-navy-950">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
