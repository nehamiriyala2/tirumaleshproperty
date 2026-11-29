"use server";

/** Gallery, locations, enquiries and site settings. */
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/server";
import { slugify } from "@/lib/format";
import { revalidateGallery, revalidateLocations, revalidateSettings } from "@/lib/revalidate";
import { removeStoredFiles } from "@/lib/storage";
import {
  enquiryUpdateSchema,
  fieldErrors,
  galleryTypeSchema,
  locationSchema,
  settingsSchema,
  type ActionResult,
} from "@/lib/validation";

/* ---------------------------------------------------------------- gallery */

const galleryUpdateSchema = z.object({
  title: z.string().trim().max(200).optional().nullable(),
  alt: z.string().trim().max(300).optional().nullable(),
  type: galleryTypeSchema,
  ventureId: z.coerce.number().int().positive().optional().nullable(),
  published: z.boolean(),
});

export async function updateGalleryItem(id: number, input: z.input<typeof galleryUpdateSchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = galleryUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the fields.", fieldErrors: fieldErrors(parsed.error) };
  const r = await prisma.galleryItem
    .update({ where: { id }, data: { ...parsed.data, ventureId: parsed.data.ventureId ?? null, updatedBy: admin.email } })
    .catch(() => null);
  if (!r) return { ok: false, error: "Item not found." };
  revalidateGallery();
  return { ok: true, message: "Saved." };
}

export async function reorderGallery(ids: number[]): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!ids.every(Number.isInteger)) return { ok: false, error: "Invalid order." };
  await prisma.$transaction(ids.map((id, i) => prisma.galleryItem.update({ where: { id }, data: { sortOrder: i + 1, updatedBy: admin.email } })));
  revalidateGallery();
  return { ok: true, message: "Order saved." };
}

export async function deleteGalleryItem(id: number): Promise<ActionResult> {
  await requireAdmin();
  const g = await prisma.galleryItem.findUnique({ where: { id } });
  if (!g) return { ok: false, error: "Item not found." };
  await prisma.galleryItem.delete({ where: { id } });
  await removeStoredFiles(g.storageKeys);
  revalidateGallery();
  return { ok: true, message: "Deleted." };
}

/* ---------------------------------------------------------------- locations */

async function uniqueLocationSlug(name: string, exceptId?: number) {
  const root = slugify(name);
  for (let n = 1; n < 200; n++) {
    const slug = n === 1 ? root : `${root}-${n}`;
    const hit = await prisma.location.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === exceptId) return slug;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function createLocation(input: z.input<typeof locationSchema>): Promise<ActionResult<{ id: number }>> {
  const admin = await requireAdmin();
  const parsed = locationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const max = await prisma.location.aggregate({ _max: { sortOrder: true } });
  const l = await prisma.location.create({
    data: {
      ...parsed.data,
      slug: await uniqueLocationSlug(parsed.data.name),
      sortOrder: (max._max.sortOrder ?? 0) + 1,
      updatedBy: admin.email,
    },
  });
  revalidateLocations();
  return { ok: true, data: { id: l.id }, message: "Location added." };
}

export async function updateLocation(id: number, input: z.input<typeof locationSchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = locationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const r = await prisma.location.update({ where: { id }, data: { ...parsed.data, updatedBy: admin.email } }).catch(() => null);
  if (!r) return { ok: false, error: "Location not found." };
  revalidateLocations();
  return { ok: true, message: "Saved." };
}

export async function reorderLocations(ids: number[]): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!ids.every(Number.isInteger)) return { ok: false, error: "Invalid order." };
  await prisma.$transaction(ids.map((id, i) => prisma.location.update({ where: { id }, data: { sortOrder: i + 1, updatedBy: admin.email } })));
  revalidateLocations();
  return { ok: true, message: "Order saved." };
}

export async function removeLocationImage(id: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const l = await prisma.location.findUnique({ where: { id } });
  if (!l) return { ok: false, error: "Location not found." };
  await prisma.location.update({
    where: { id },
    data: { imageUrl: null, imageWidth: null, imageHeight: null, storageKeys: [], updatedBy: admin.email },
  });
  await removeStoredFiles(l.storageKeys);
  revalidateLocations();
  return { ok: true, message: "Image removed." };
}

export async function deleteLocation(id: number): Promise<ActionResult> {
  await requireAdmin();
  const l = await prisma.location.findUnique({ where: { id } });
  if (!l) return { ok: false, error: "Location not found." };
  await prisma.location.delete({ where: { id } });
  await removeStoredFiles(l.storageKeys);
  revalidateLocations();
  return { ok: true, message: "Location deleted." };
}

/* ---------------------------------------------------------------- enquiries */

export async function updateEnquiry(id: number, input: z.input<typeof enquiryUpdateSchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = enquiryUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the fields.", fieldErrors: fieldErrors(parsed.error) };
  const r = await prisma.enquiry.update({ where: { id }, data: { ...parsed.data, updatedBy: admin.email } }).catch(() => null);
  if (!r) return { ok: false, error: "Enquiry not found." };
  return { ok: true, message: "Enquiry updated." };
}

export async function deleteEnquiry(id: number): Promise<ActionResult> {
  await requireAdmin();
  const r = await prisma.enquiry.delete({ where: { id } }).catch(() => null);
  if (!r) return { ok: false, error: "Enquiry not found." };
  return { ok: true, message: "Enquiry deleted." };
}

/* ---------------------------------------------------------------- settings */

export async function updateSettings(input: z.input<typeof settingsSchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    create: { id: 1, ...parsed.data, updatedBy: admin.email },
    update: { ...parsed.data, updatedBy: admin.email },
  });
  revalidateSettings();
  return { ok: true, message: "Settings saved. The site is updated." };
}
