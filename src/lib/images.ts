import "server-only";
import sharp, { type Metadata } from "sharp";

/**
 * Image handling rule: uploaded images are used exactly as supplied.
 * The original file is stored byte-for-byte. Variants are only resized to FIT within a
 * width (never cropped, never painted over) and re-encoded as WebP. Nothing is removed,
 * blurred or covered — developer names, logos, approval numbers and watermarks stay intact.
 */

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const PDF_MIME = "application/pdf";

export const VARIANTS = [
  { name: "thumb", width: 480, quality: 82 },
  { name: "medium", width: 1280, quality: 86 },
  { name: "large", width: 2400, quality: 90 },
] as const;
export type VariantName = (typeof VARIANTS)[number]["name"];

const FORMAT_TO_MIME: Record<string, (typeof IMAGE_MIME)[number]> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heif: "image/avif", // sharp reports AVIF as "heif"
};

export type ProcessedImage = {
  mimeType: string;
  ext: string;
  width: number;
  height: number;
  variants: { name: VariantName; body: Buffer }[];
};

/** Validates by content (not file name) and builds the WebP variants. */
export async function processImage(body: Buffer): Promise<ProcessedImage> {
  let meta: Metadata;
  try {
    meta = await sharp(body).metadata();
  } catch {
    throw new UploadError("This file is not a readable image.");
  }
  const isHeic = meta.format === "heif" && meta.compression !== "av1";
  const mimeType = meta.format && !isHeic ? FORMAT_TO_MIME[meta.format] : undefined;
  if (!mimeType || !meta.width || !meta.height) {
    throw new UploadError("Only JPG, PNG, WebP or AVIF images are allowed. (iPhone HEIC photos: export as JPG first.)");
  }
  const rotated = (meta.orientation ?? 1) >= 5;
  const width = rotated ? meta.height : meta.width;
  const height = rotated ? meta.width : meta.height;

  const variants = await Promise.all(
    VARIANTS.map(async (v) => ({
      name: v.name,
      body: await sharp(body, { limitInputPixels: 268_402_689 })
        .rotate() // honour camera orientation only
        .resize({ width: v.width, fit: "inside", withoutEnlargement: true })
        .webp({ quality: v.quality, effort: 4, smartSubsample: true })
        .toBuffer(),
    })),
  );

  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" }[mimeType];
  return { mimeType, ext, width, height, variants };
}

export function assertPdf(body: Buffer) {
  if (body.subarray(0, 5).toString("latin1") !== "%PDF-") throw new UploadError("Only PDF files are allowed here.");
}

export class UploadError extends Error {}
