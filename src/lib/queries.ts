import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { TAGS } from "@/lib/revalidate";
import type {
  GalleryDTO,
  ImageDTO,
  LocationDTO,
  PlotCounts,
  SettingsDTO,
  VentureCardDTO,
  VentureDetailDTO,
} from "@/lib/types";
import { DEFAULT_STATUS_COLORS, type GalleryTypeKey } from "@/lib/format";
import type { HotspotCoords } from "@/lib/types";

/**
 * Public, read-only queries. Only PUBLISHED ventures (and published gallery/location rows)
 * are ever returned. Results are cached and tagged; admin saves call revalidateTag().
 */

const num = (d: Prisma.Decimal | null | undefined) => (d == null ? null : Number(d));

type ImgRow = {
  id: number;
  type: ImageDTO["type"];
  url: string;
  urlLarge: string | null;
  urlMedium: string | null;
  urlThumb: string | null;
  width: number | null;
  height: number | null;
  alt: string | null;
  caption: string | null;
};

export function toImageDTO(i: ImgRow, fallbackAlt: string): ImageDTO {
  return {
    id: i.id,
    type: i.type,
    src: i.url,
    display: i.urlLarge ?? i.url,
    thumb: i.urlMedium ?? i.urlThumb ?? i.url,
    width: i.width ?? 1600,
    height: i.height ?? 1200,
    alt: i.alt || fallbackAlt,
    caption: i.caption,
  };
}

const imageSelect = {
  id: true,
  type: true,
  url: true,
  urlLarge: true,
  urlMedium: true,
  urlThumb: true,
  width: true,
  height: true,
  alt: true,
  caption: true,
} as const;

function emptyCounts(): PlotCounts {
  return { AVAILABLE: 0, BOOKED: 0, SOLD: 0, HOLD: 0, total: 0 };
}

async function plotCountsFor(ventureIds: number[]): Promise<Map<number, PlotCounts>> {
  const map = new Map<number, PlotCounts>();
  if (!ventureIds.length) return map;
  const rows = await prisma.plot.groupBy({
    by: ["ventureId", "status"],
    where: { ventureId: { in: ventureIds } },
    _count: { _all: true },
  });
  for (const r of rows) {
    const c = map.get(r.ventureId) ?? emptyCounts();
    c[r.status] = r._count._all;
    c.total += r._count._all;
    map.set(r.ventureId, c);
  }
  return map;
}

const isTuda = (approvalType: string | null) => !!approvalType && /tuda/i.test(approvalType);

/* ---------------------------------------------------------------- settings */

export const getSettings = unstable_cache(
  async (): Promise<SettingsDTO> => {
    const s = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    const name = s?.companyName || "Tirumalesh Developers";
    return {
      companyName: name,
      tagline: s?.tagline ?? null,
      phone: s?.phone ?? null,
      whatsapp: s?.whatsapp ?? null,
      whatsappMessage: s?.whatsappMessage || `Hello ${name}, I would like to know more about your plots.`,
      email: s?.email ?? null,
      address: s?.address ?? null,
      officeHours: s?.officeHours ?? null,
      social: { facebook: s?.facebookUrl ?? null, instagram: s?.instagramUrl ?? null, youtube: s?.youtubeUrl ?? null },
      heroTitle: s?.heroTitle || s?.tagline || "Your Dream Plot. Your Future Investment.",
      heroSubtitle: s?.heroSubtitle ?? null,
      heroImage: s?.heroImageUrl
        ? { src: s.heroImageUrl, width: s.heroImageWidth ?? 1600, height: s.heroImageHeight ?? 1067 }
        : null,
      logo: s?.logoUrl
        ? { src: s.logoUrl, width: s.logoWidth ?? 1204, height: s.logoHeight ?? 751 }
        : { src: "/images/logo.png", width: 1204, height: 751 },
      stats: {
        ventures: s?.statVentures ?? null,
        locations: s?.statLocations ?? null,
        tuda: s?.statTuda ?? null,
        happyBuyers: s?.statHappyBuyers ?? null,
      },
      aboutText: s?.aboutText ?? null,
      statusColors: {
        AVAILABLE: s?.colorAvailable || DEFAULT_STATUS_COLORS.AVAILABLE,
        BOOKED: s?.colorBooked || DEFAULT_STATUS_COLORS.BOOKED,
        SOLD: s?.colorSold || DEFAULT_STATUS_COLORS.SOLD,
        HOLD: s?.colorHold || DEFAULT_STATUS_COLORS.HOLD,
      },
    };
  },
  ["settings"],
  { tags: [TAGS.settings], revalidate: 3600 },
);

/* ---------------------------------------------------------------- ventures */

export const getPublishedVentures = unstable_cache(
  async (): Promise<VentureCardDTO[]> => {
    const rows = await prisma.venture.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        location: true,
        shortDescription: true,
        priceText: true,
        saleStatus: true,
        approvalType: true,
        approvalNumber: true,
        totalPlots: true,
        displayOrder: true,
        images: { select: imageSelect, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      },
    });
    const counts = await plotCountsFor(rows.map((r) => r.id));
    return rows.map((v) => {
      const cover = v.images.find((i) => i.type === "COVER") ?? v.images[0];
      return {
        id: v.id,
        slug: v.slug,
        name: v.name,
        location: v.location,
        shortDescription: v.shortDescription,
        priceText: v.priceText,
        saleStatus: v.saleStatus,
        isTuda: isTuda(v.approvalType),
        approvalNumber: v.approvalNumber,
        cover: cover ? toImageDTO(cover, v.name) : null,
        plotCounts: counts.get(v.id) ?? emptyCounts(),
        totalPlots: v.totalPlots,
        displayOrder: v.displayOrder,
      };
    });
  },
  ["published-ventures"],
  { tags: [TAGS.ventures], revalidate: 3600 },
);

export const getVentureBySlug = unstable_cache(
  async (slug: string): Promise<VentureDetailDTO | null> => loadVentureDetail(slug, false),
  ["venture-by-slug"],
  { tags: [TAGS.ventures], revalidate: 3600 },
);

/**
 * Admin-only draft preview: same data, drafts included, never cached.
 * The caller MUST verify the admin session first (see /ventures/[slug]?preview=1).
 */
export async function getVentureForPreview(slug: string): Promise<VentureDetailDTO | null> {
  return loadVentureDetail(slug, true);
}

async function loadVentureDetail(slug: string, includeDrafts: boolean): Promise<VentureDetailDTO | null> {
  {
    const v = await prisma.venture.findFirst({
      where: includeDrafts ? { slug } : { slug, status: "PUBLISHED" },
      include: {
        images: { select: imageSelect, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        amenities: { include: { amenity: true }, orderBy: { amenity: { sortOrder: "asc" } } },
        plots: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        documents: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        stats: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }] },
        whyCards: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }] },
        nearby: { orderBy: [{ displayOrder: "asc" }, { id: "asc" }] },
        phases: {
          orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
          include: { hotspots: { orderBy: { id: "asc" } } },
        },
      },
    });
    if (!v) return null;
    const counts = emptyCounts();
    for (const p of v.plots) {
      counts[p.status]++;
      counts.total++;
    }
    const images = v.images.map((i) => toImageDTO(i, v.name));
    const cover = images.find((i) => i.type === "COVER") ?? images[0] ?? null;
    // Natural sort of plot numbers ("2" before "10", "12A" after "12").
    const plots = [...v.plots].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.plotNumber.localeCompare(b.plotNumber, undefined, { numeric: true }),
    );
    return {
      id: v.id,
      slug: v.slug,
      name: v.name,
      location: v.location,
      shortDescription: v.shortDescription,
      priceText: v.priceText,
      saleStatus: v.saleStatus,
      isTuda: isTuda(v.approvalType),
      approvalNumber: v.approvalNumber,
      cover,
      plotCounts: counts,
      totalPlots: v.totalPlots,
      displayOrder: v.displayOrder,
      address: v.address,
      longDescription: v.longDescription,
      priceValue: num(v.priceValue),
      priceUnit: v.priceUnit,
      plotSizeRange: v.plotSizeRange,
      approvalType: v.approvalType,
      developerName: v.developerName,
      marketedBy: v.marketedBy,
      mapLink: v.mapLink,
      latitude: num(v.latitude),
      longitude: num(v.longitude),
      highlights: Array.isArray(v.highlights) ? (v.highlights as unknown[]).filter((h): h is string => typeof h === "string") : [],
      seoTitle: v.seoTitle,
      seoDescription: v.seoDescription,
      images,
      amenities: v.amenities.map(({ amenity: a }) => ({ id: a.id, key: a.key, name: a.name, nameTe: a.nameTe })),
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
        phaseId: p.phaseId,
      })),
      documents: v.documents.map((d) => ({ id: d.id, title: d.title, type: d.type, url: d.url, bytes: d.bytes })),
      updatedAt: v.updatedAt.toISOString(),
      mapEmbedUrl: v.mapEmbedUrl,
      locationText: v.locationText,
      brochure: v.brochureUrl
        ? {
            url: v.brochureUrl,
            mime: v.brochureMime,
            preview: v.brochurePreviewUrl,
            isPdf: v.brochureMime === "application/pdf" || /\.pdf($|\?)/i.test(v.brochureUrl),
          }
        : null,
      stats: v.stats.filter((s) => s.value.trim()).map((s) => ({ label: s.label, value: s.value })),
      whyCards: v.whyCards.map((c) => ({ title: c.title, text: c.text, icon: c.icon })),
      nearby: v.nearby.map((n) => ({ label: n.label, distanceText: n.distanceText })),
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
          id: h.id,
          plotId: h.plotId,
          shape: h.shapeType,
          coords: h.coords as HotspotCoords,
        })),
      })),
    };
  }
}

/** Minimal list for the sitemap. */
export const getPublishedSlugs = unstable_cache(
  async () =>
    (
      await prisma.venture.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
        orderBy: { displayOrder: "asc" },
      })
    ).map((v) => ({ slug: v.slug, updatedAt: v.updatedAt.toISOString() })),
  ["published-slugs"],
  { tags: [TAGS.ventures], revalidate: 3600 },
);

/* ---------------------------------------------------------------- locations */

export const getLocations = unstable_cache(
  async (): Promise<LocationDTO[]> => {
    const rows = await prisma.location.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    return rows.map((l) => ({
      id: l.id,
      name: l.name,
      slug: l.slug,
      description: l.description,
      distance: l.distance,
      mapQuery: l.mapQuery,
      image: l.imageUrl ? { src: l.imageUrl, width: l.imageWidth ?? 1600, height: l.imageHeight ?? 1200 } : null,
    }));
  },
  ["locations"],
  { tags: [TAGS.locations], revalidate: 3600 },
);

/* ---------------------------------------------------------------- gallery */

const IMAGE_TO_GALLERY: Partial<Record<ImageDTO["type"], GalleryTypeKey>> = {
  COVER: "SITE_PHOTO",
  GALLERY: "SITE_PHOTO",
  SITE_PHOTO: "SITE_PHOTO",
  LAYOUT: "LAYOUT",
  BROCHURE: "DOCUMENT",
};

/** Gallery items + images of published ventures, de-duplicated by file. */
export const getGallery = unstable_cache(
  async (): Promise<GalleryDTO[]> => {
    const [items, ventures] = await Promise.all([
      prisma.galleryItem.findMany({
        where: { published: true, OR: [{ ventureId: null }, { venture: { status: "PUBLISHED" } }] },
        include: { venture: { select: { slug: true, name: true } } },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.venture.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        select: { slug: true, name: true, images: { select: imageSelect, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
      }),
    ]);
    const seen = new Set<string>();
    const out: GalleryDTO[] = [];
    for (const v of ventures) {
      for (const i of v.images) {
        const type = IMAGE_TO_GALLERY[i.type];
        if (!type || seen.has(i.url)) continue;
        seen.add(i.url);
        out.push({ key: `v${i.id}`, type, ventureSlug: v.slug, ventureName: v.name, image: toImageDTO(i, v.name) });
      }
    }
    for (const g of items) {
      if (seen.has(g.url)) continue;
      seen.add(g.url);
      out.push({
        key: `g${g.id}`,
        type: g.type,
        ventureSlug: g.venture?.slug ?? null,
        ventureName: g.venture?.name ?? null,
        image: toImageDTO(
          { ...g, type: "GALLERY", caption: g.title, alt: g.alt ?? g.title },
          g.title ?? "Gallery image",
        ),
      });
    }
    return out;
  },
  ["gallery"],
  { tags: [TAGS.gallery, TAGS.ventures], revalidate: 3600 },
);

/* ---------------------------------------------------------------- stats */

export async function getHomeStats(settings: SettingsDTO, ventures: VentureCardDTO[], locationCount: number) {
  const s = settings.stats;
  return {
    ventures: s.ventures ?? ventures.length,
    locations: s.locations ?? (new Set(ventures.map((v) => v.location).filter(Boolean)).size || locationCount),
    tuda: s.tuda ?? ventures.filter((v) => v.isTuda).length,
    happyBuyers: s.happyBuyers,
  };
}
