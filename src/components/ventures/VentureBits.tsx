import Image from "next/image";
import { site } from "@/data/site";
import type { Status, Venture } from "@/data/ventures";

const statusStyle: Record<Status, string> = {
  available: "bg-emerald-500/95 text-white",
  enquire: "bg-white/95 text-navy-900",
  "coming-soon": "bg-gold-500 text-navy-950",
};

export function StatusPill({ status, label, className = "" }: { status: Status; label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${statusStyle[status]} ${className}`}>
      <span className={`size-1.5 rounded-full ${status === "available" ? "animate-pulse bg-white" : "bg-current"}`} />
      {label}
    </span>
  );
}

/**
 * Venture cover. Layout/brochure images are shown whole (contain) on a paper
 * background so nothing important is cropped; photographs fill the frame.
 * Ventures without images get a branded panel — never a stock photo.
 */
export function VentureCover({ venture, sizes, priority }: { venture: Venture; sizes: string; priority?: boolean }) {
  const c = venture.cover;
  if (!c) {
    return (
      <div className="bg-blueprint absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-6 text-center">
        <div className="rounded-2xl bg-white px-4 py-3 shadow-lift">
          <Image src={site.logo.src} width={site.logo.width} height={site.logo.height} alt="" sizes="120px" className="h-14 w-auto" />
        </div>
        <p className="text-sm font-medium text-white/70">Layout &amp; photographs coming soon</p>
      </div>
    );
  }
  const isPhoto = venture.photos.some((p) => p.src === c.src);
  return (
    <Image
      src={c.src}
      alt={c.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
        isPhoto ? "object-cover" : "bg-[#f4f2ec] object-contain p-2"
      }`}
    />
  );
}
