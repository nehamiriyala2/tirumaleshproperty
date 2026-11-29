"use server";

/** Venture images and documents (uploads themselves go through /api/admin/uploads). */
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/server";
import { revalidateVentures } from "@/lib/revalidate";
import { removeStoredFiles } from "@/lib/storage";
import { documentTypeSchema, fieldErrors, imageMetaSchema, type ActionResult } from "@/lib/validation";
import { z } from "zod";

async function touchVenture(ventureId: number, by: string) {
  const v = await prisma.venture.update({ where: { id: ventureId }, data: { updatedBy: by }, select: { slug: true } });
  revalidateVentures(v.slug);
}

export async function updateImage(id: number, input: { alt?: string | null; caption?: string | null; type: string }): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = imageMetaSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the fields.", fieldErrors: fieldErrors(parsed.error) };
  const img = await prisma.ventureImage.findUnique({ where: { id } });
  if (!img) return { ok: false, error: "Image not found." };
  await prisma.$transaction(async (tx) => {
    if (parsed.data.type === "COVER" && img.type !== "COVER") {
      await tx.ventureImage.updateMany({ where: { ventureId: img.ventureId, type: "COVER" }, data: { type: "GALLERY", updatedBy: admin.email } });
    }
    await tx.ventureImage.update({ where: { id }, data: { ...parsed.data, updatedBy: admin.email } });
  });
  await touchVenture(img.ventureId, admin.email);
  return { ok: true, message: "Image updated." };
}

export async function setCoverImage(id: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const img = await prisma.ventureImage.findUnique({ where: { id } });
  if (!img) return { ok: false, error: "Image not found." };
  await prisma.$transaction([
    prisma.ventureImage.updateMany({ where: { ventureId: img.ventureId, type: "COVER" }, data: { type: "GALLERY", updatedBy: admin.email } }),
    prisma.ventureImage.update({ where: { id }, data: { type: "COVER", updatedBy: admin.email } }),
  ]);
  await touchVenture(img.ventureId, admin.email);
  return { ok: true, message: "Cover image set." };
}

export async function reorderImages(ventureId: number, ids: number[]): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!ids.every(Number.isInteger)) return { ok: false, error: "Invalid order." };
  await prisma.$transaction(
    ids.map((id, i) => prisma.ventureImage.updateMany({ where: { id, ventureId }, data: { sortOrder: i + 1, updatedBy: admin.email } })),
  );
  await touchVenture(ventureId, admin.email);
  return { ok: true, message: "Order saved." };
}

export async function deleteImage(id: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const img = await prisma.ventureImage.findUnique({ where: { id } });
  if (!img) return { ok: false, error: "Image not found." };
  await prisma.ventureImage.delete({ where: { id } });
  // Seeded images in /public/images have no storage keys and are never deleted from disk.
  await removeStoredFiles(img.storageKeys);
  await touchVenture(img.ventureId, admin.email);
  return { ok: true, message: "Image deleted." };
}

const docSchema = z.object({ title: z.string().trim().min(1, "Enter a title").max(200), type: documentTypeSchema });

export async function updateDocument(id: number, input: { title: string; type: string }): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = docSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the fields.", fieldErrors: fieldErrors(parsed.error) };
  const doc = await prisma.document.update({ where: { id }, data: { ...parsed.data, updatedBy: admin.email } }).catch(() => null);
  if (!doc) return { ok: false, error: "Document not found." };
  if (doc.ventureId) await touchVenture(doc.ventureId, admin.email);
  return { ok: true, message: "Document updated." };
}

export async function reorderDocuments(ventureId: number, ids: number[]): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!ids.every(Number.isInteger)) return { ok: false, error: "Invalid order." };
  await prisma.$transaction(
    ids.map((id, i) => prisma.document.updateMany({ where: { id, ventureId }, data: { sortOrder: i + 1, updatedBy: admin.email } })),
  );
  await touchVenture(ventureId, admin.email);
  return { ok: true, message: "Order saved." };
}

export async function deleteDocument(id: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc) return { ok: false, error: "Document not found." };
  await prisma.document.delete({ where: { id } });
  await removeStoredFiles(doc.storageKeys);
  if (doc.ventureId) await touchVenture(doc.ventureId, admin.email);
  return { ok: true, message: "Document deleted." };
}
