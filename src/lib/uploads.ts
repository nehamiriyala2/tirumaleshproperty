import "server-only";
import { prisma } from "@/lib/db";
import type { AdminUser } from "@/lib/auth/server";
import { IMAGE_TYPE_LABEL } from "@/lib/format";
import { UploadError } from "@/lib/images";
import { revalidateGallery, revalidateLocations, revalidateSettings, revalidateVentures } from "@/lib/revalidate";
import { removeStoredFiles, safeSegment } from "@/lib/storage";
import type { UploadTarget } from "@/lib/validation";

export type ImageAsset = {
  kind: "image";
  url: string;
  urlLarge: string;
  urlMedium: string;
  urlThumb: string;
  width: number;
  height: number;
  bytes: number;
  mimeType: string;
  keys: string[];
};
export type FileAsset = { kind: "file"; url: string; bytes: number; mimeType: string; keys: string[] };
export type Asset = ImageAsset | FileAsset;

/** Documents take PDFs; everything else takes images. */
export const targetWantsPdf = (t: UploadTarget) => t.kind === "document";

/** Storage folder for a target — venture uploads go to uploads/<ventureSlug>/. */
export async function folderForTarget(t: UploadTarget): Promise<string> {
  switch (t.kind) {
    case "venture-image":
    case "document": {
      const v = await prisma.venture.findUnique({ where: { id: t.ventureId }, select: { slug: true } });
      if (!v) throw new UploadError("Venture not found.");
      return safeSegment(v.slug, "venture");
    }
    case "gallery":
      return "gallery";
    case "location":
      return "locations";
    default:
      return "site";
  }
}

/**
 * Writes the uploaded asset to the database for its target and revalidates the public pages.
 * If the database write fails, the stored files are removed again.
 */
export async function persistUpload(t: UploadTarget, asset: Asset, admin: AdminUser, originalName: string) {
  const by = admin.email;
  const baseName = originalName.replace(/\.[^.]+$/, "").slice(0, 200) || "Document";
  let oldKeys: unknown = null;

  try {
    switch (t.kind) {
      case "venture-image": {
        if (asset.kind !== "image") throw new UploadError("Please upload an image.");
        const v = await prisma.venture.findUnique({ where: { id: t.ventureId }, select: { id: true, slug: true, name: true } });
        if (!v) throw new UploadError("Venture not found.");
        const fields = {
          url: asset.url,
          urlLarge: asset.urlLarge,
          urlMedium: asset.urlMedium,
          urlThumb: asset.urlThumb,
          width: asset.width,
          height: asset.height,
          bytes: asset.bytes,
          mimeType: asset.mimeType,
          storageKeys: asset.keys,
          updatedBy: by,
        };
        let row;
        if (t.replaceId) {
          const old = await prisma.ventureImage.findFirst({ where: { id: t.replaceId, ventureId: v.id } });
          if (!old) throw new UploadError("Image to replace was not found.");
          oldKeys = old.storageKeys;
          row = await prisma.ventureImage.update({ where: { id: old.id }, data: fields });
        } else {
          const max = await prisma.ventureImage.aggregate({ where: { ventureId: v.id }, _max: { sortOrder: true } });
          row = await prisma.$transaction(async (tx) => {
            if (t.imageType === "COVER") {
              await tx.ventureImage.updateMany({ where: { ventureId: v.id, type: "COVER" }, data: { type: "GALLERY", updatedBy: by } });
            }
            return tx.ventureImage.create({
              data: {
                ...fields,
                ventureId: v.id,
                type: t.imageType,
                alt: `${v.name} — ${IMAGE_TYPE_LABEL[t.imageType].toLowerCase()}`,
                sortOrder: (max._max.sortOrder ?? 0) + 1,
              },
            });
          });
        }
        await prisma.venture.update({ where: { id: v.id }, data: { updatedBy: by } });
        revalidateVentures(v.slug);
        await removeStoredFiles(oldKeys);
        return row;
      }

      case "document": {
        if (asset.kind !== "file") throw new UploadError("Please upload a PDF.");
        const v = await prisma.venture.findUnique({ where: { id: t.ventureId }, select: { id: true, slug: true } });
        if (!v) throw new UploadError("Venture not found.");
        const max = await prisma.document.aggregate({ where: { ventureId: v.id }, _max: { sortOrder: true } });
        const row = await prisma.document.create({
          data: {
            ventureId: v.id,
            title: t.title || baseName,
            type: t.docType,
            url: asset.url,
            bytes: asset.bytes,
            mimeType: asset.mimeType,
            storageKeys: asset.keys,
            sortOrder: (max._max.sortOrder ?? 0) + 1,
            updatedBy: by,
          },
        });
        revalidateVentures(v.slug);
        return row;
      }

      case "gallery": {
        if (asset.kind !== "image") throw new UploadError("Please upload an image.");
        if (t.ventureId) {
          const exists = await prisma.venture.count({ where: { id: t.ventureId } });
          if (!exists) throw new UploadError("Venture not found.");
        }
        const max = await prisma.galleryItem.aggregate({ _max: { sortOrder: true } });
        const row = await prisma.galleryItem.create({
          data: {
            ventureId: t.ventureId ?? null,
            type: t.galleryType,
            title: t.title || baseName,
            alt: t.title || baseName,
            url: asset.url,
            urlLarge: asset.urlLarge,
            urlMedium: asset.urlMedium,
            urlThumb: asset.urlThumb,
            width: asset.width,
            height: asset.height,
            storageKeys: asset.keys,
            sortOrder: (max._max.sortOrder ?? 0) + 1,
            updatedBy: by,
          },
        });
        revalidateGallery();
        return row;
      }

      case "location": {
        if (asset.kind !== "image") throw new UploadError("Please upload an image.");
        const old = await prisma.location.findUnique({ where: { id: t.locationId } });
        if (!old) throw new UploadError("Location not found.");
        oldKeys = old.storageKeys;
        const row = await prisma.location.update({
          where: { id: old.id },
          data: {
            imageUrl: asset.urlLarge,
            imageWidth: asset.width,
            imageHeight: asset.height,
            storageKeys: asset.keys,
            updatedBy: by,
          },
        });
        revalidateLocations();
        await removeStoredFiles(oldKeys);
        return row;
      }

      case "hero":
      case "logo": {
        if (asset.kind !== "image") throw new UploadError("Please upload an image.");
        const data =
          t.kind === "hero"
            ? { heroImageUrl: asset.urlLarge, heroImageWidth: asset.width, heroImageHeight: asset.height }
            : { logoUrl: asset.url, logoWidth: asset.width, logoHeight: asset.height };
        const row = await prisma.siteSetting.upsert({
          where: { id: 1 },
          create: { id: 1, ...data, updatedBy: by },
          update: { ...data, updatedBy: by },
        });
        revalidateSettings();
        return row;
      }
    }
  } catch (e) {
    await removeStoredFiles(asset.keys);
    throw e;
  }
}
