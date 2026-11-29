import "server-only";
import type { EnquiryStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { DEFAULT_STATUS_COLORS } from "@/lib/format";
import type {
  DocumentTypeKey,
  EnquiryStatusKey,
  GalleryTypeKey,
  ImageTypeKey,
  PlotStatusKey,
  PriceUnitKey,
  SaleStatusKey,
} from "@/lib/format";

/** Read queries for the admin panel. Admin pages see drafts too. All results are plain, serialisable data. */

const num = (d: Prisma.Decimal | null | undefined) => (d == null ? null : Number(d));
const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

export type PlotSummary = Record<PlotStatusKey, number> & { total: number };
const emptySummary = (): PlotSummary => ({ AVAILABLE: 0, BOOKED: 0, SOLD: 0, HOLD: 0, total: 0 });

async function plotSummaries(): Promise<Map<number, PlotSummary>> {
  const rows = await prisma.plot.groupBy({ by: ["ventureId", "status"], _count: { _all: true } });
  const map = new Map<number, PlotSummary>();
  for (const r of rows) {
    const s = map.get(r.ventureId) ?? emptySummary();
    s[r.status] = r._count._all;
    s.total += r._count._all;
    map.set(r.ventureId, s);
  }
  return map;
}

/* ---------------------------------------------------------------- dashboard */

export async function getDashboard() {
  const [published, drafts, plotRows, newEnquiries, totalEnquiries, latest] = await Promise.all([
    prisma.venture.count({ where: { status: "PUBLISHED" } }),
    prisma.venture.count({ where: { status: "DRAFT" } }),
    prisma.plot.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.enquiry.count(),
    prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const plots = emptySummary();
  for (const r of plotRows) {
    plots[r.status] = r._count._all;
    plots.total += r._count._all;
  }
  return {
    ventures: { published, drafts, total: published + drafts },
    plots,
    enquiries: { new: newEnquiries, total: totalEnquiries },
    latest: latest.map(toEnquiryRow),
  };
}

export async function countNewEnquiries() {
  return prisma.enquiry.count({ where: { status: "NEW" } });
}

/* ---------------------------------------------------------------- ventures */

export type VentureListRow = {
  id: number;
  name: string;
  slug: string;
  location: string | null;
  status: "DRAFT" | "PUBLISHED";
  saleStatus: SaleStatusKey;
  displayOrder: number;
  thumb: string | null;
  plots: PlotSummary;
  updatedAt: string;
  updatedBy: string | null;
};

export async function listVentures(): Promise<VentureListRow[]> {
  const [rows, sums] = await Promise.all([
    prisma.venture.findMany({
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        location: true,
        status: true,
        saleStatus: true,
        displayOrder: true,
        updatedAt: true,
        updatedBy: true,
        images: { select: { type: true, url: true, urlThumb: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      },
    }),
    plotSummaries(),
  ]);
  return rows.map((v) => {
    const cover = v.images.find((i) => i.type === "COVER") ?? v.images[0];
    return {
      id: v.id,
      name: v.name,
      slug: v.slug,
      location: v.location,
      status: v.status,
      saleStatus: v.saleStatus,
      displayOrder: v.displayOrder,
      thumb: cover ? cover.urlThumb ?? cover.url : null,
      plots: sums.get(v.id) ?? emptySummary(),
      updatedAt: v.updatedAt.toISOString(),
      updatedBy: v.updatedBy,
    };
  });
}

export type VentureFormValues = {
  name: string;
  slug: string;
  location: string;
  address: string;
  shortDescription: string;
  longDescription: string;
  priceText: string;
  priceValue: string;
  priceUnit: PriceUnitKey | "";
  plotSizeRange: string;
  approvalType: string;
  approvalNumber: string;
  totalPlots: string;
  developerName: string;
  marketedBy: string;
  mapLink: string;
  mapEmbedUrl: string;
  locationText: string;
  latitude: string;
  longitude: string;
  highlights: string[];
  amenityIds: number[];
  seoTitle: string;
  seoDescription: string;
  status: "DRAFT" | "PUBLISHED";
  saleStatus: SaleStatusKey;
};

export type AdminImage = {
  id: number;
  type: ImageTypeKey;
  url: string;
  thumb: string;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string;
  bytes: number | null;
};

export type AdminPlot = {
  id: number;
  plotNumber: string;
  sizeSqYd: number | null;
  sizeSqFt: number | null;
  facing: string | null;
  dimensions: string | null;
  priceText: string | null;
  priceValue: number | null;
  status: PlotStatusKey;
  isCorner: boolean;
  notes: string | null;
  phaseId: number | null;
  updatedAt: string;
  updatedBy: string | null;
};

export type AdminHotspot = {
  plotNumber: string;
  shape: "RECT" | "POLYGON";
  coords: { x: number; y: number; w: number; h: number } | { points: [number, number][] };
};

export type AdminPhase = {
  id: number;
  name: string;
  image: { src: string; display: string; width: number; height: number } | null;
  hotspots: AdminHotspot[];
  plotCount: number;
};

export type AdminDocument = { id: number; title: string; type: DocumentTypeKey; url: string; bytes: number | null };

export type AdminVenture = {
  id: number;
  slug: string;
  name: string;
  status: "DRAFT" | "PUBLISHED";
  updatedAt: string;
  updatedBy: string | null;
  values: VentureFormValues;
  images: AdminImage[];
  plots: AdminPlot[];
  documents: AdminDocument[];
  stats: { label: string; value: string }[];
  whyCards: { title: string; text: string; icon: string }[];
  nearby: { label: string; distanceText: string }[];
  brochure: { url: string; mime: string | null; preview: string | null; isPdf: boolean } | null;
  phases: AdminPhase[];
};

const s = (v: string | null | undefined) => v ?? "";
const n = (v: Prisma.Decimal | number | null | undefined) => (v == null ? "" : String(Number(v)));

export const emptyVentureValues = (): VentureFormValues => ({
  name: "",
  slug: "",
  location: "",
  address: "",
  shortDescription: "",
  longDescription: "",
  priceText: "",
  priceValue: "",
  priceUnit: "",
  plotSizeRange: "",
  approvalType: "",
  approvalNumber: "",
  totalPlots: "",
  developerName: "",
  marketedBy: "",
  mapLink: "",
  mapEmbedUrl: "",
  locationText: "",
  latitude: "",
  longitude: "",
  highlights: [],
  amenityIds: [],
  seoTitle: "",
  seoDescription: "",
  status: "DRAFT",
  saleStatus: "ENQUIRE",
});

export async function getVentureForAdmin(id: number): Promise<AdminVenture | null> {
  const v = await prisma.venture.findUnique({
    where: { id },
    include: {
      amenities: true,
      images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      plots: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      documents: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      stats: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }] },
      whyCards: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }] },
      nearby: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }] },
      phases: {
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        include: {
          hotspots: { orderBy: { id: "asc" }, include: { plot: { select: { plotNumber: true } } } },
          _count: { select: { plots: true } },
        },
      },
    },
  });
  if (!v) return null;
  const plots = [...v.plots].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.plotNumber.localeCompare(b.plotNumber, undefined, { numeric: true }),
  );
  return {
    id: v.id,
    slug: v.slug,
    name: v.name,
    status: v.status,
    updatedAt: v.updatedAt.toISOString(),
    updatedBy: v.updatedBy,
    values: {
      name: v.name,
      slug: v.slug,
      location: s(v.location),
      address: s(v.address),
      shortDescription: s(v.shortDescription),
      longDescription: s(v.longDescription),
      priceText: s(v.priceText),
      priceValue: n(v.priceValue),
      priceUnit: v.priceUnit ?? "",
      plotSizeRange: s(v.plotSizeRange),
      approvalType: s(v.approvalType),
      approvalNumber: s(v.approvalNumber),
      totalPlots: v.totalPlots == null ? "" : String(v.totalPlots),
      developerName: s(v.developerName),
      marketedBy: s(v.marketedBy),
      mapLink: s(v.mapLink),
      mapEmbedUrl: s(v.mapEmbedUrl),
      locationText: s(v.locationText),
      latitude: n(v.latitude),
      longitude: n(v.longitude),
      highlights: Array.isArray(v.highlights) ? (v.highlights as unknown[]).filter((h): h is string => typeof h === "string") : [],
      amenityIds: v.amenities.map((a) => a.amenityId),
      seoTitle: s(v.seoTitle),
      seoDescription: s(v.seoDescription),
      status: v.status,
      saleStatus: v.saleStatus,
    },
    images: v.images.map((i) => ({
      id: i.id,
      type: i.type,
      url: i.url,
      thumb: i.urlMedium ?? i.urlThumb ?? i.url,
      width: i.width,
      height: i.height,
      alt: s(i.alt),
      caption: s(i.caption),
      bytes: i.bytes,
    })),
    plots: plots.map((p) => ({
      id: p.id,
      plotNumber: p.plotNumber,
      sizeSqYd: num(p.sizeSqYd),
      sizeSqFt: num(p.sizeSqFt),
      facing: p.facing,
      dimensions: p.dimensions,
      priceText: p.priceText,
      priceValue: num(p.priceValue),
      status: p.status,
      isCorner: p.isCorner,
      notes: p.notes,
      phaseId: p.phaseId,
      updatedAt: p.updatedAt.toISOString(),
      updatedBy: p.updatedBy,
    })),
    documents: v.documents.map((d) => ({ id: d.id, title: d.title, type: d.type, url: d.url, bytes: d.bytes })),
    stats: v.stats.map((x) => ({ label: x.label, value: x.value })),
    whyCards: v.whyCards.map((x) => ({ title: x.title, text: s(x.text), icon: x.icon })),
    nearby: v.nearby.map((x) => ({ label: x.label, distanceText: s(x.distanceText) })),
    brochure: v.brochureUrl
      ? {
          url: v.brochureUrl,
          mime: v.brochureMime,
          preview: v.brochurePreviewUrl,
          isPdf: v.brochureMime === "application/pdf" || /\.pdf($|\?)/i.test(v.brochureUrl),
        }
      : null,
    phases: v.phases.map((ph) => ({
      id: ph.id,
      name: ph.name,
      image: ph.layoutImageUrl
        ? {
            src: ph.layoutImageUrl,
            display: ph.layoutImageLarge ?? ph.layoutImageUrl,
            width: ph.layoutImageWidth ?? 1600,
            height: ph.layoutImageHeight ?? 1200,
          }
        : null,
      hotspots: ph.hotspots.map((h) => ({
        plotNumber: h.plot.plotNumber,
        shape: h.shapeType,
        coords: h.coords as AdminHotspot["coords"],
      })),
      plotCount: ph._count.plots,
    })),
  };
}

export async function getAmenities() {
  return prisma.amenity.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, key: true, name: true } });
}

/** Location names for the venture "location" datalist. */
export async function getLocationSuggestions(): Promise<string[]> {
  const [locs, vents] = await Promise.all([
    prisma.location.findMany({ select: { name: true }, orderBy: { sortOrder: "asc" } }),
    prisma.venture.findMany({ select: { location: true }, distinct: ["location"] }),
  ]);
  return Array.from(new Set([...locs.map((l) => l.name), ...vents.map((v) => v.location).filter((x): x is string => !!x)]));
}

export async function ventureOptions() {
  return prisma.venture.findMany({
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    select: { id: true, name: true, status: true },
  });
}

/* ---------------------------------------------------------------- enquiries */

export type EnquiryRow = {
  id: number;
  createdAt: string;
  name: string;
  phone: string;
  ventureName: string | null;
  plotInterested: string | null;
  message: string | null;
  kind: string;
  source: string;
  visitDate: string | null;
  status: EnquiryStatusKey;
  notes: string | null;
  sourcePath: string | null;
  updatedAt: string;
  updatedBy: string | null;
};

function toEnquiryRow(e: Prisma.EnquiryGetPayload<object>): EnquiryRow {
  return {
    id: e.id,
    createdAt: e.createdAt.toISOString(),
    name: e.name,
    phone: e.phone,
    ventureName: e.ventureName,
    plotInterested: e.plotInterested,
    message: e.message,
    kind: e.kind,
    source: e.source,
    visitDate: e.visitDate ? e.visitDate.toISOString().slice(0, 10) : null,
    status: e.status,
    notes: e.notes,
    sourcePath: e.sourcePath,
    updatedAt: e.updatedAt.toISOString(),
    updatedBy: e.updatedBy,
  };
}

export const ENQUIRIES_PER_PAGE = 25;

export const ENQUIRY_SOURCES = ["enquiry", "brochure", "callback"] as const;

export async function listEnquiries(opts: { status?: string; source?: string; q?: string; page?: number }) {
  const where: Prisma.EnquiryWhereInput = {};
  if (opts.status && ["NEW", "CONTACTED", "CLOSED"].includes(opts.status)) where.status = opts.status as EnquiryStatus;
  if (opts.source && (ENQUIRY_SOURCES as readonly string[]).includes(opts.source)) where.source = opts.source;
  const q = opts.q?.trim();
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { phone: { contains: q } },
      { ventureName: { contains: q } },
      { message: { contains: q } },
      { plotInterested: { contains: q } },
    ];
  }
  const page = Math.max(1, opts.page ?? 1);
  const [total, rows, counts] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ENQUIRIES_PER_PAGE,
      take: ENQUIRIES_PER_PAGE,
    }),
    prisma.enquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const byStatus: Record<EnquiryStatusKey, number> = { NEW: 0, CONTACTED: 0, CLOSED: 0 };
  for (const c of counts) byStatus[c.status] = c._count._all;
  return { total, page, pages: Math.max(1, Math.ceil(total / ENQUIRIES_PER_PAGE)), rows: rows.map(toEnquiryRow), byStatus };
}

/* ---------------------------------------------------------------- gallery */

export type AdminGalleryItem = {
  id: number;
  type: GalleryTypeKey;
  title: string;
  alt: string;
  url: string;
  thumb: string;
  ventureId: number | null;
  published: boolean;
};

export async function listGallery(): Promise<AdminGalleryItem[]> {
  const rows = await prisma.galleryItem.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return rows.map((g) => ({
    id: g.id,
    type: g.type,
    title: s(g.title),
    alt: s(g.alt),
    url: g.url,
    thumb: g.urlMedium ?? g.urlThumb ?? g.url,
    ventureId: g.ventureId,
    published: g.published,
  }));
}

/* ---------------------------------------------------------------- locations */

export type AdminLocation = {
  id: number;
  name: string;
  slug: string;
  description: string;
  distance: string;
  mapQuery: string;
  imageUrl: string | null;
  published: boolean;
  ventureCount: number;
};

export async function listLocations(): Promise<AdminLocation[]> {
  const [rows, vents] = await Promise.all([
    prisma.location.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.venture.groupBy({ by: ["location"], _count: { _all: true } }),
  ]);
  const counts = new Map(vents.map((v) => [(v.location ?? "").toLowerCase(), v._count._all]));
  return rows.map((l) => ({
    id: l.id,
    name: l.name,
    slug: l.slug,
    description: s(l.description),
    distance: s(l.distance),
    mapQuery: s(l.mapQuery),
    imageUrl: l.imageUrl,
    published: l.published,
    ventureCount: counts.get(l.name.toLowerCase()) ?? 0,
  }));
}

/* ---------------------------------------------------------------- settings */

export async function getSettingsForAdmin() {
  const st = await prisma.siteSetting.findUnique({ where: { id: 1 } });
  return {
    values: {
      companyName: st?.companyName ?? "Tirumalesh Developers",
      tagline: s(st?.tagline),
      phone: s(st?.phone),
      whatsapp: s(st?.whatsapp),
      whatsappMessage: s(st?.whatsappMessage),
      email: s(st?.email),
      address: s(st?.address),
      officeHours: s(st?.officeHours),
      facebookUrl: s(st?.facebookUrl),
      instagramUrl: s(st?.instagramUrl),
      youtubeUrl: s(st?.youtubeUrl),
      heroTitle: s(st?.heroTitle),
      heroSubtitle: s(st?.heroSubtitle),
      statVentures: st?.statVentures == null ? "" : String(st.statVentures),
      statLocations: st?.statLocations == null ? "" : String(st.statLocations),
      statTuda: st?.statTuda == null ? "" : String(st.statTuda),
      statHappyBuyers: st?.statHappyBuyers == null ? "" : String(st.statHappyBuyers),
      aboutText: s(st?.aboutText),
      colorAvailable: st?.colorAvailable ?? DEFAULT_STATUS_COLORS.AVAILABLE,
      colorBooked: st?.colorBooked ?? DEFAULT_STATUS_COLORS.BOOKED,
      colorSold: st?.colorSold ?? DEFAULT_STATUS_COLORS.SOLD,
      colorHold: st?.colorHold ?? DEFAULT_STATUS_COLORS.HOLD,
    },
    heroImageUrl: st?.heroImageUrl ?? null,
    logoUrl: st?.logoUrl ?? null,
    updatedAt: iso(st?.updatedAt),
    updatedBy: st?.updatedBy ?? null,
  };
}
export type SettingsValues = Awaited<ReturnType<typeof getSettingsForAdmin>>["values"];

/** Configured plot status colours (for the admin colour tokens). */
export async function getStatusColors() {
  const st = await prisma.siteSetting.findUnique({
    where: { id: 1 },
    select: { colorAvailable: true, colorBooked: true, colorSold: true, colorHold: true },
  });
  return {
    AVAILABLE: st?.colorAvailable ?? DEFAULT_STATUS_COLORS.AVAILABLE,
    BOOKED: st?.colorBooked ?? DEFAULT_STATUS_COLORS.BOOKED,
    SOLD: st?.colorSold ?? DEFAULT_STATUS_COLORS.SOLD,
    HOLD: st?.colorHold ?? DEFAULT_STATUS_COLORS.HOLD,
  };
}
