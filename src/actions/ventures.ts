"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/server";
import { coordsFromMapLink, slugify } from "@/lib/format";
import { revalidateVentures } from "@/lib/revalidate";
import { removeStoredFiles } from "@/lib/storage";
import { fieldErrors, ventureSchema, type ActionResult, type VentureInput } from "@/lib/validation";

/** Default "Why invest" cards for a new venture (editable afterwards). */
const DEFAULT_WHY_CARDS = [
  { title: "Prime Connectivity", icon: "route", text: "Well connected to highways, Tirupati and the region's key landmarks, so daily travel stays easy." },
  { title: "Green & Peaceful Living", icon: "trees", text: "Planned layouts with wide roads, parks and avenue plantation for a calm, healthy neighbourhood." },
  { title: "Excellent Investment Value", icon: "trending-up", text: "Land in a fast-growing corridor around Tirupati — a sound long-term investment for your family." },
];

async function uniqueSlug(base: string, exceptId?: number): Promise<string> {
  const root = slugify(base);
  for (let n = 1; n < 500; n++) {
    const slug = n === 1 ? root : `${root}-${n}`;
    const hit = await prisma.venture.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === exceptId) return slug;
  }
  return `${root}-${Date.now().toString(36)}`;
}

function toData(d: ReturnType<typeof ventureSchema.parse>) {
  // A pasted Google Maps link fills in the coordinates when they are left empty.
  const fromLink = d.latitude == null || d.longitude == null ? coordsFromMapLink(d.mapLink) : null;
  return {
    name: d.name,
    location: d.location,
    address: d.address,
    shortDescription: d.shortDescription,
    longDescription: d.longDescription,
    priceText: d.priceText,
    priceValue: d.priceValue,
    priceUnit: d.priceUnit ?? null,
    plotSizeRange: d.plotSizeRange,
    approvalType: d.approvalType,
    approvalNumber: d.approvalNumber,
    totalPlots: d.totalPlots,
    developerName: d.developerName,
    marketedBy: d.marketedBy,
    mapLink: d.mapLink,
    mapEmbedUrl: d.mapEmbedUrl,
    locationText: d.locationText,
    latitude: d.latitude ?? fromLink?.lat ?? null,
    longitude: d.longitude ?? fromLink?.lng ?? null,
    highlights: d.highlights,
    seoTitle: d.seoTitle,
    seoDescription: d.seoDescription,
    status: d.status,
    saleStatus: d.saleStatus,
  };
}

export async function createVenture(input: VentureInput): Promise<ActionResult<{ id: number; slug: string }>> {
  const admin = await requireAdmin();
  const parsed = ventureSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const slug = await uniqueSlug(d.slug || d.name);
  const max = await prisma.venture.aggregate({ _max: { displayOrder: true } });
  const v = await prisma.venture.create({
    data: {
      ...toData(d),
      slug,
      displayOrder: (max._max.displayOrder ?? 0) + 1,
      updatedBy: admin.email,
      amenities: { create: d.amenityIds.map((amenityId) => ({ amenityId })) },
      whyCards: { create: DEFAULT_WHY_CARDS.map((c, i) => ({ ...c, displayOrder: i + 1, updatedBy: admin.email })) },
    },
  });
  revalidateVentures(v.slug);
  return { ok: true, data: { id: v.id, slug: v.slug }, message: "Venture created." };
}

export async function updateVenture(id: number, input: VentureInput): Promise<ActionResult<{ slug: string }>> {
  const admin = await requireAdmin();
  const parsed = ventureSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const old = await prisma.venture.findUnique({ where: { id }, select: { slug: true } });
  if (!old) return { ok: false, error: "Venture not found." };

  let slug = old.slug;
  if (d.slug && d.slug !== old.slug) {
    const clash = await prisma.venture.findUnique({ where: { slug: d.slug }, select: { id: true } });
    if (clash && clash.id !== id) return { ok: false, error: "That slug is already used.", fieldErrors: { slug: "Already used by another venture" } };
    slug = d.slug;
  }

  await prisma.$transaction([
    prisma.venture.update({ where: { id }, data: { ...toData(d), slug, updatedBy: admin.email } }),
    prisma.ventureAmenity.deleteMany({ where: { ventureId: id } }),
    prisma.ventureAmenity.createMany({ data: d.amenityIds.map((amenityId) => ({ ventureId: id, amenityId })), skipDuplicates: true }),
  ]);
  revalidateVentures(old.slug, slug);
  return { ok: true, data: { slug }, message: "Saved." };
}

export async function setVentureStatus(id: number, status: "DRAFT" | "PUBLISHED"): Promise<ActionResult> {
  const admin = await requireAdmin();
  const v = await prisma.venture.update({ where: { id }, data: { status, updatedBy: admin.email } }).catch(() => null);
  if (!v) return { ok: false, error: "Venture not found." };
  revalidateVentures(v.slug);
  return { ok: true, message: status === "PUBLISHED" ? `${v.name} is now live.` : `${v.name} is now hidden from the site.` };
}

export async function reorderVentures(ids: number[]): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!Array.isArray(ids) || ids.some((n) => !Number.isInteger(n))) return { ok: false, error: "Invalid order." };
  await prisma.$transaction(
    ids.map((id, i) => prisma.venture.update({ where: { id }, data: { displayOrder: i + 1, updatedBy: admin.email } })),
  );
  revalidateVentures();
  return { ok: true, message: "Order saved." };
}

export async function deleteVenture(id: number): Promise<ActionResult> {
  await requireAdmin();
  const v = await prisma.venture.findUnique({
    where: { id },
    include: {
      images: { select: { storageKeys: true } },
      documents: { select: { storageKeys: true } },
      phases: { select: { storageKeys: true } },
    },
  });
  if (!v) return { ok: false, error: "Venture not found." };
  await prisma.venture.delete({ where: { id } });
  // Every uploaded file of the venture: images, documents, phase layout images and the brochure.
  const keyLists = [...v.images, ...v.documents, ...v.phases].map((x) => x.storageKeys).concat([v.brochureStorageKeys]);
  await removeStoredFiles(keyLists.flatMap((k) => (Array.isArray(k) ? k : [])));
  revalidateVentures(v.slug);
  return { ok: true, message: `${v.name} deleted.` };
}

/** Copies the venture's details, amenities and plots (not uploaded files) into a new draft. */
export async function duplicateVenture(id: number): Promise<ActionResult<{ id: number }>> {
  const admin = await requireAdmin();
  const v = await prisma.venture.findUnique({
    where: { id },
    include: { amenities: true, plots: true, stats: true, whyCards: true, nearby: true },
  });
  if (!v) return { ok: false, error: "Venture not found." };
  const max = await prisma.venture.aggregate({ _max: { displayOrder: true } });
  const { id: _id, createdAt: _c, updatedAt: _u, amenities, plots, stats, whyCards, nearby, ...rest } = v;
  void _id; void _c; void _u;
  const strip = <T extends { id: number; ventureId: number; updatedAt: Date }>(r: T) => {
    const { id: _a, ventureId: _b, updatedAt: _d, ...x } = r;
    void _a; void _b; void _d;
    return { ...x, updatedBy: admin.email };
  };
  const copy = await prisma.venture.create({
    data: {
      ...rest,
      highlights: rest.highlights ?? Prisma.JsonNull,
      // Uploaded files are not shared between copies (deleting one would delete the other's file).
      brochureUrl: null,
      brochureMime: null,
      brochurePreviewUrl: null,
      brochureStorageKeys: Prisma.JsonNull,
      stats: { create: stats.map(strip) },
      whyCards: { create: whyCards.map(strip) },
      nearby: { create: nearby.map(strip) },
      name: `${v.name} (copy)`,
      slug: await uniqueSlug(`${v.slug}-copy`),
      status: "DRAFT",
      displayOrder: (max._max.displayOrder ?? 0) + 1,
      updatedBy: admin.email,
      amenities: { create: amenities.map((a) => ({ amenityId: a.amenityId })) },
      plots: {
        create: plots.map((p) => ({
          plotNumber: p.plotNumber,
          sizeSqYd: p.sizeSqYd,
          sizeSqFt: p.sizeSqFt,
          facing: p.facing,
          dimensions: p.dimensions,
          priceText: p.priceText,
          priceValue: p.priceValue,
          status: p.status,
          isCorner: p.isCorner,
          notes: p.notes,
          sortOrder: p.sortOrder,
          updatedBy: admin.email,
        })),
      },
    },
  });
  revalidateVentures();
  return { ok: true, data: { id: copy.id }, message: "Copied as a new draft." };
}
