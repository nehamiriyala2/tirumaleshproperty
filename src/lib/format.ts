/** Display helpers shared by the public site and the admin panel (client-safe). */

export const PRICE_UNITS = ["PER_ANKANAM", "PER_SQ_YD", "PER_SQ_FT", "TOTAL"] as const;
export type PriceUnitKey = (typeof PRICE_UNITS)[number];
export const PRICE_UNIT_LABEL: Record<PriceUnitKey, string> = {
  PER_ANKANAM: "per ankanam",
  PER_SQ_YD: "per sq yd",
  PER_SQ_FT: "per sq ft",
  TOTAL: "total",
};

export const PLOT_STATUSES = ["AVAILABLE", "BOOKED", "SOLD", "HOLD"] as const;
export type PlotStatusKey = (typeof PLOT_STATUSES)[number];

export const SALE_STATUSES = ["AVAILABLE", "ENQUIRE", "UPCOMING", "SOLD_OUT"] as const;
export type SaleStatusKey = (typeof SALE_STATUSES)[number];

export const IMAGE_TYPES = ["COVER", "GALLERY", "LAYOUT", "BROCHURE", "SITE_PHOTO"] as const;
export type ImageTypeKey = (typeof IMAGE_TYPES)[number];
export const IMAGE_TYPE_LABEL: Record<ImageTypeKey, string> = {
  COVER: "Cover",
  GALLERY: "Gallery",
  LAYOUT: "Layout plan",
  BROCHURE: "Brochure",
  SITE_PHOTO: "Site photo",
};

export const DOCUMENT_TYPES = ["APPROVAL", "BROCHURE", "LAYOUT", "OTHER"] as const;
export type DocumentTypeKey = (typeof DOCUMENT_TYPES)[number];
export const DOCUMENT_TYPE_LABEL: Record<DocumentTypeKey, string> = {
  APPROVAL: "Approval letter",
  BROCHURE: "Brochure",
  LAYOUT: "Layout",
  OTHER: "Other",
};

export const GALLERY_TYPES = ["SITE_PHOTO", "LAYOUT", "DOCUMENT"] as const;
export type GalleryTypeKey = (typeof GALLERY_TYPES)[number];

export const ENQUIRY_STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
export type EnquiryStatusKey = (typeof ENQUIRY_STATUSES)[number];

/** Tailwind classes for colour-coded plot status chips (AA contrast on white). */
/**
 * Plot status colour tokens. The colours are CSS variables (--plot-available etc.) defined in
 * globals.css with the defaults below and overridden from Site Settings at runtime
 * (see statusColorCss in src/lib/status-colors.ts). `-fg` is the readable text colour on top
 * (dark on orange, white on blue/red/grey) so chips meet AA contrast.
 */
export const DEFAULT_STATUS_COLORS: Record<PlotStatusKey, string> = {
  AVAILABLE: "#F97316",
  BOOKED: "#2563EB",
  SOLD: "#DC2626",
  HOLD: "#6B7280",
};

export const PLOT_STATUS_VAR: Record<PlotStatusKey, string> = {
  AVAILABLE: "--plot-available",
  BOOKED: "--plot-booked",
  SOLD: "--plot-sold",
  HOLD: "--plot-hold",
};

export const PLOT_STATUS_STYLE: Record<PlotStatusKey, { chip: string; dot: string; fill: string }> = {
  AVAILABLE: {
    chip: "bg-[var(--plot-available)] text-[var(--plot-available-fg)] ring-black/10",
    dot: "bg-[var(--plot-available)]",
    fill: "var(--plot-available)",
  },
  BOOKED: {
    chip: "bg-[var(--plot-booked)] text-[var(--plot-booked-fg)] ring-black/10",
    dot: "bg-[var(--plot-booked)]",
    fill: "var(--plot-booked)",
  },
  SOLD: {
    chip: "bg-[var(--plot-sold)] text-[var(--plot-sold-fg)] ring-black/10",
    dot: "bg-[var(--plot-sold)]",
    fill: "var(--plot-sold)",
  },
  HOLD: {
    chip: "bg-[var(--plot-hold)] text-[var(--plot-hold-fg)] ring-black/10",
    dot: "bg-[var(--plot-hold)]",
    fill: "var(--plot-hold)",
  },
};

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function formatINR(n: number | null | undefined): string {
  return n == null ? "" : `₹${inr.format(n)}`;
}

export function formatNumber(n: number | null | undefined): string {
  return n == null ? "" : inr.format(n);
}

/** Digits-only phone for tel: links. */
export const telHref = (phone?: string | null) => {
  const n = (phone ?? "").replace(/[^\d+]/g, "");
  return n ? `tel:${n}` : null;
};

export function whatsappHref(number: string | null | undefined, message: string): string | null {
  const n = (number ?? "").replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : null;
}

export function slugify(s: string): string {
  return (
    s
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "venture"
  );
}

export function mapsEmbedUrl(opts: { lat?: number | null; lng?: number | null; query?: string | null }): string | null {
  if (opts.lat != null && opts.lng != null) return `https://maps.google.com/maps?q=${opts.lat},${opts.lng}&z=15&output=embed`;
  if (opts.query) return `https://maps.google.com/maps?q=${encodeURIComponent(opts.query)}&z=13&output=embed`;
  return null;
}

export function mapsDirectionsUrl(opts: { lat?: number | null; lng?: number | null; query?: string | null; link?: string | null }): string | null {
  if (opts.lat != null && opts.lng != null) return `https://www.google.com/maps/dir/?api=1&destination=${opts.lat},${opts.lng}`;
  if (opts.link) return opts.link;
  if (opts.query) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(opts.query)}`;
  return null;
}

/** Pulls coordinates out of a pasted Google Maps link, when it contains them. */
export function coordsFromMapLink(link?: string | null): { lat: number; lng: number } | null {
  if (!link) return null;
  const m = link.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/) ?? link.match(/[?&](?:q|query|ll|destination)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export function formatBytes(n?: number | null) {
  if (!n) return "";
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
