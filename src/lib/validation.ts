/**
 * zod schemas shared by client forms and server actions/route handlers.
 * The server ALWAYS re-validates; client validation is only for quick feedback.
 */
import { z } from "zod";
import {
  DOCUMENT_TYPES,
  ENQUIRY_STATUSES,
  GALLERY_TYPES,
  IMAGE_TYPES,
  PLOT_STATUSES,
  PRICE_UNITS,
  SALE_STATUSES,
} from "./format";

const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

const optNumber = (opts: { min?: number; max?: number; int?: boolean } = {}) =>
  z
    .union([z.string(), z.number()])
    .optional()
    .nullable()
    .transform((v, ctx) => {
      if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) return null;
      const n = typeof v === "number" ? v : Number(String(v).replace(/[,₹\s]/g, ""));
      if (!Number.isFinite(n)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Enter a number" });
        return z.NEVER;
      }
      if (opts.int && !Number.isInteger(n)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Enter a whole number" });
        return z.NEVER;
      }
      if (opts.min !== undefined && n < opts.min) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Must be at least ${opts.min}` });
        return z.NEVER;
      }
      if (opts.max !== undefined && n > opts.max) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Must be at most ${opts.max}` });
        return z.NEVER;
      }
      return n;
    });

const optUrl = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .nullable()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^https?:\/\//i.test(v), "Must start with http:// or https://");

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug is too short")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lower-case letters, numbers and single hyphens only");

/* ---------------------------------------------------------------- auth */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Enter your email").email("Enter a valid email address").max(191),
  password: z.string().min(1, "Enter your password").max(200),
  remember: z.boolean().default(false),
  next: z.string().max(500).optional().default(""),
  /** Honeypot — real users never fill it. */
  company: z.string().max(200).optional().default(""),
});
export type LoginInput = z.input<typeof loginSchema>;

/* ---------------------------------------------------------------- ventures */

export const ventureSchema = z.object({
  name: z.string().trim().min(2, "Enter the venture name").max(160),
  slug: z.union([slugSchema, z.literal("")]).optional().transform((v) => v || null),
  location: optText(160),
  address: optText(500),
  shortDescription: optText(2000),
  longDescription: optText(20000),
  priceText: optText(160),
  priceValue: optNumber({ min: 0, max: 999_999_999_999 }),
  priceUnit: z.enum(PRICE_UNITS).optional().nullable().or(z.literal("").transform(() => null)),
  plotSizeRange: optText(160),
  approvalType: optText(80),
  approvalNumber: optText(160),
  totalPlots: optNumber({ min: 0, max: 100000, int: true }),
  developerName: optText(160),
  marketedBy: optText(160),
  mapLink: optUrl,
  /** Google Maps "Embed a map" URL, or the whole <iframe> code (the src is extracted). */
  mapEmbedUrl: z
    .string()
    .trim()
    .max(4000)
    .optional()
    .nullable()
    .transform((v) => {
      if (!v) return null;
      const src = v.match(/src=["']([^"']+)["']/i)?.[1] ?? v;
      return src.replace(/&amp;/g, "&");
    })
    .refine(
      (v) => v === null || /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/i.test(v),
      'Paste the Google Maps "Embed a map" link (starts with https://www.google.com/maps/embed?)',
    ),
  locationText: optText(3000),
  latitude: optNumber({ min: -90, max: 90 }),
  longitude: optNumber({ min: -180, max: 180 }),
  highlights: z.array(z.string().trim().max(300)).max(50).default([]).transform((a) => a.filter(Boolean)),
  amenityIds: z.array(z.coerce.number().int().positive()).max(100).default([]),
  seoTitle: optText(160),
  seoDescription: optText(320),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  saleStatus: z.enum(SALE_STATUSES).default("ENQUIRE"),
});
export type VentureInput = z.input<typeof ventureSchema>;
export type VentureData = z.output<typeof ventureSchema>;

/* ---------------------------------------------------------------- plots */

export const plotSchema = z.object({
  plotNumber: z.string().trim().min(1, "Enter the plot number").max(32),
  sizeSqYd: optNumber({ min: 0, max: 10_000_000 }),
  sizeSqFt: optNumber({ min: 0, max: 100_000_000 }),
  facing: optText(40),
  dimensions: optText(120),
  priceText: optText(120),
  priceValue: optNumber({ min: 0, max: 999_999_999_999 }),
  status: z.enum(PLOT_STATUSES).default("AVAILABLE"),
  isCorner: z.coerce.boolean().default(false),
  notes: optText(500),
  phaseId: z.coerce.number().int().positive().optional().nullable().or(z.literal("").transform(() => null)),
});
export type PlotInput = z.input<typeof plotSchema>;
export type PlotData = z.output<typeof plotSchema>;

/** Column headers for CSV import/export. */
export const PLOT_CSV_COLUMNS = [
  "plot_number",
  "phase",
  "size_sq_yd",
  "size_sq_ft",
  "facing",
  "dimensions",
  "price_text",
  "price_value",
  "status",
  "is_corner",
  "notes",
] as const;

/* ---------------------------------------------------------------- images / docs / gallery */

export const imageMetaSchema = z.object({
  alt: optText(300),
  caption: optText(300),
  type: z.enum(IMAGE_TYPES),
});

export const documentTypeSchema = z.enum(DOCUMENT_TYPES);
export const galleryTypeSchema = z.enum(GALLERY_TYPES);

/** What an upload is for. Sent with every upload (local or Cloudinary). */
export const uploadTargetSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("venture-image"),
    ventureId: z.coerce.number().int().positive(),
    imageType: z.enum(IMAGE_TYPES).default("GALLERY"),
    replaceId: z.coerce.number().int().positive().optional(),
  }),
  z.object({
    kind: z.literal("document"),
    ventureId: z.coerce.number().int().positive(),
    docType: z.enum(DOCUMENT_TYPES).default("OTHER"),
    title: z.string().trim().max(200).optional(),
  }),
  z.object({
    kind: z.literal("gallery"),
    ventureId: z.coerce.number().int().positive().optional().nullable(),
    galleryType: z.enum(GALLERY_TYPES).default("SITE_PHOTO"),
    title: z.string().trim().max(200).optional(),
  }),
  z.object({ kind: z.literal("location"), locationId: z.coerce.number().int().positive() }),
  /** Venture brochure — image or PDF. */
  z.object({ kind: z.literal("brochure"), ventureId: z.coerce.number().int().positive() }),
  /** Layout image of a phase (used for the hotspot map). */
  z.object({ kind: z.literal("phase-layout"), phaseId: z.coerce.number().int().positive() }),
  z.object({ kind: z.literal("hero") }),
  z.object({ kind: z.literal("logo") }),
]);
export type UploadTarget = z.infer<typeof uploadTargetSchema>;

/* ---------------------------------------------------------------- locations */

export const locationSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(120),
  description: optText(5000),
  distance: optText(160),
  mapQuery: optText(500),
  published: z.coerce.boolean().default(true),
});

/* ---------------------------------------------------------------- enquiries */

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s()-]/g, ""))
    .refine((s) => /^(\+?91)?[6-9]\d{9}$/.test(s), "Enter a valid 10-digit Indian mobile number"),
  ventureSlug: z.string().trim().max(191).optional().default(""),
  plot: z.string().trim().max(40, "Plot number is too long").optional().default(""),
  message: z.string().trim().max(1000, "Message is too long").optional().default(""),
  kind: z.enum(["enquiry", "callback"]).default("enquiry"),
  /** "enquiry" (forms) or "brochure" (brochure download lead). */
  source: z.enum(["enquiry", "brochure", "callback"]).default("enquiry"),
  /** Preferred site-visit date, YYYY-MM-DD, today or later. */
  visitDate: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Choose a valid date")
    .refine((v) => !v || v >= new Date(Date.now() - 864e5).toISOString().slice(0, 10), "Choose today or a later date"),
  sourcePath: z.string().trim().max(300).optional().default(""),
  /** Honeypot — must stay empty. */
  website: z.string().max(0, "Invalid submission").optional().default(""),
});
export type EnquiryInput = z.input<typeof enquirySchema>;

export const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
  notes: optText(5000),
});

/* ---------------------------------------------------------------- settings */

const hexColor = (fallback: string) =>
  z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => v || fallback)
    .refine((v) => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v), "Use a hex colour like #F97316");

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  tagline: optText(200),
  phone: optText(40),
  whatsapp: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? v.replace(/\D/g, "") : null))
    .refine((v) => v === null || /^\d{10,15}$/.test(v), "Digits only with country code, e.g. 919182269660"),
  whatsappMessage: optText(500),
  email: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email"),
  address: optText(500),
  officeHours: optText(160),
  facebookUrl: optUrl,
  instagramUrl: optUrl,
  youtubeUrl: optUrl,
  heroTitle: optText(200),
  heroSubtitle: optText(500),
  statVentures: optNumber({ min: 0, max: 100000, int: true }),
  statLocations: optNumber({ min: 0, max: 100000, int: true }),
  statTuda: optNumber({ min: 0, max: 100000, int: true }),
  statHappyBuyers: optNumber({ min: 0, max: 10000000, int: true }),
  aboutText: optText(10000),
  colorAvailable: hexColor("#F97316"),
  colorBooked: hexColor("#2563EB"),
  colorSold: hexColor("#DC2626"),
  colorHold: hexColor("#6B7280"),
});

/* ---------------------------------------------------------------- venture microsite lists */

export const statsSchema = z
  .array(z.object({ label: z.string().trim().min(1, "Enter a label").max(80), value: z.string().trim().max(40) }))
  .max(12)
  .transform((rows) => rows.filter((r) => r.value !== ""));

export const WHY_ICON_KEYS = ["route", "trees", "trending-up", "shield", "school", "building", "landmark", "plane", "train", "home", "sparkles", "indian-rupee"] as const;

export const whyCardsSchema = z
  .array(
    z.object({
      title: z.string().trim().min(1, "Enter a title").max(120),
      text: optText(1000),
      icon: z.enum(WHY_ICON_KEYS).default("sparkles"),
    }),
  )
  .max(6);

export const nearbySchema = z
  .array(z.object({ label: z.string().trim().min(1, "Enter a place").max(200), distanceText: optText(60) }))
  .max(40);

export const phaseNameSchema = z.string().trim().min(1, "Enter a name").max(80);

const pct = z.number().min(0).max(100);
export const hotspotSchema = z.discriminatedUnion("shape", [
  z.object({
    shape: z.literal("RECT"),
    plotNumber: z.string().trim().min(1).max(32),
    coords: z.object({ x: pct, y: pct, w: z.number().min(0.05).max(100), h: z.number().min(0.05).max(100) }),
  }),
  z.object({
    shape: z.literal("POLYGON"),
    plotNumber: z.string().trim().min(1).max(32),
    coords: z.object({ points: z.array(z.tuple([pct, pct])).min(3).max(64) }),
  }),
]);
export const hotspotsSchema = z.array(hotspotSchema).max(3000);
export type HotspotInput = z.infer<typeof hotspotSchema>;

/** First error message per field, for forms. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) {
    const k = i.path.join(".");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
