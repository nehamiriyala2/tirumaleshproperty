import Image from "next/image";
import { Building2, Inbox, LayoutGrid, type LucideIcon } from "lucide-react";

export type Brand = { name: string; logo: { src: string; width: number; height: number } };

const FEATURES: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Building2, title: "Manage Ventures", text: "Details, images, brochures and documents." },
  { Icon: LayoutGrid, title: "Live Plot Availability", text: "Update plot status and layout maps instantly." },
  { Icon: Inbox, title: "Enquiry Inbox", text: "Every lead and brochure request in one list." },
];

/** Faint layout-plan line pattern (roads + plot grid), drawn inline — no external images. */
function PlanPattern() {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-white" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="auth-plan" width="160" height="120" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.09">
            <rect x="8" y="8" width="32" height="44" />
            <rect x="40" y="8" width="32" height="44" />
            <rect x="8" y="68" width="32" height="44" />
            <rect x="40" y="68" width="32" height="44" />
            <rect x="88" y="8" width="64" height="44" />
            <rect x="88" y="68" width="30" height="44" />
            <rect x="118" y="68" width="34" height="44" />
          </g>
          <g stroke="currentColor" strokeWidth="0.8" opacity="0.06" strokeDasharray="4 5">
            <path d="M0 60h160M80 0v120" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#auth-plan)" />
    </svg>
  );
}

function LogoBadge({ brand, size }: { brand: Brand; size: "sm" | "lg" }) {
  // The logo is navy artwork, so it sits on a white badge to stay visible on the navy panel.
  const h = size === "lg" ? "h-20" : "h-12";
  return (
    <span className={`inline-flex ${h} items-center rounded-2xl bg-white px-3 py-2 shadow-lg ring-1 ring-black/5`}>
      <Image
        src={brand.logo.src}
        width={brand.logo.width}
        height={brand.logo.height}
        alt={brand.name}
        priority
        sizes={size === "lg" ? "200px" : "130px"}
        className="h-full w-auto"
      />
    </span>
  );
}

/** Navy brand panel: full-height left column on desktop, compact header band on mobile/tablet. */
export default function BrandPanel({ brand }: { brand: Brand }) {
  return (
    <>
      {/* Mobile / tablet band */}
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 px-4 pb-20 pt-8 text-center lg:hidden">
        <PlanPattern />
        <LogoBadge brand={brand} size="sm" />
        <p className="mt-4 font-display text-xl font-semibold text-white">Admin Control Panel</p>
      </header>

      {/* Desktop panel */}
      <aside className="relative isolate hidden min-h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#030d24] p-12 text-white lg:flex xl:p-16">
        <PlanPattern />
        <div className="absolute -right-32 -top-32 -z-10 size-[420px] rounded-full bg-gold-500/10 blur-3xl" aria-hidden />
        <LogoBadge brand={brand} size="lg" />
        <div className="max-w-lg">
          <h1 className="font-display text-4xl font-semibold leading-tight xl:text-5xl">Admin Control Panel</h1>
          <p className="mt-4 text-lg text-navy-100/85">Manage ventures, plots, images and enquiries in one place.</p>
          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400 ring-1 ring-gold-400/30">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-sm text-navy-100/75">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-navy-100/60">
          © {new Date().getFullYear()} {brand.name}
        </p>
      </aside>
    </>
  );
}
