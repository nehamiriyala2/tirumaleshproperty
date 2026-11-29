import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminForApi } from "@/lib/auth/server";
import { MAX_UPLOAD_BYTES, PDF_MIME, UploadError, VARIANTS } from "@/lib/images";
import { cloudinaryFolder, cloudinaryVariant, destroyResource, fetchResource } from "@/lib/storage/cloudinary";
import { folderForTarget, persistUpload, targetAccepts, type Asset } from "@/lib/uploads";
import { uploadTargetSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  target: uploadTargetSchema,
  publicId: z.string().min(1).max(500),
  resourceType: z.enum(["image", "raw"]),
  originalName: z.string().max(300),
});

const IMAGE_FORMATS: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/**
 * Step 3 of a Cloudinary upload: the server looks the file up in Cloudinary (so size/type
 * cannot be faked), checks it, builds WebP variant URLs (resize-to-fit, never cropped) and saves it.
 */
export async function POST(req: Request) {
  const admin = await getAdminForApi(req);
  if (!admin) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  const { target, publicId, resourceType, originalName } = parsed.data;

  const reject = async (msg: string, status = 400) => {
    await destroyResource(publicId, resourceType);
    return NextResponse.json({ ok: false, error: msg }, { status });
  };

  try {
    const folder = cloudinaryFolder(await folderForTarget(target));
    if (!publicId.startsWith(`${folder}/`)) return NextResponse.json({ ok: false, error: "Unexpected upload location." }, { status: 400 });
    const accepts = targetAccepts(target);
    if ((accepts === "pdf" && resourceType !== "raw") || (accepts === "image" && resourceType !== "image")) {
      return reject("Wrong file type for this upload.");
    }

    const r = await fetchResource(publicId, resourceType);
    if (r.bytes > MAX_UPLOAD_BYTES) return reject("File is larger than 15 MB.", 413);

    let asset: Asset;
    const key = `cloudinary:${resourceType}:${r.public_id}`;
    if (resourceType === "raw") {
      const head = await fetch(r.secure_url, { headers: { Range: "bytes=0-4" } }).then((x) => x.arrayBuffer());
      if (Buffer.from(head).subarray(0, 5).toString("latin1") !== "%PDF-") return reject("Only PDF files are allowed here.");
      asset = { kind: "file", url: r.secure_url, bytes: r.bytes, mimeType: PDF_MIME, keys: [key] };
    } else {
      const mime = r.format ? IMAGE_FORMATS[r.format] : undefined;
      if (!mime || !r.width || !r.height) return reject("Only JPG, PNG, WebP or AVIF images are allowed.");
      const v = Object.fromEntries(VARIANTS.map((x) => [x.name, cloudinaryVariant(r.public_id, x.width, x.quality)]));
      asset = {
        kind: "image",
        url: r.secure_url,
        urlLarge: v.large,
        urlMedium: v.medium,
        urlThumb: v.thumb,
        width: r.width,
        height: r.height,
        bytes: r.bytes,
        mimeType: mime,
        keys: [key],
      };
    }

    const row = await persistUpload(target, asset, admin, originalName);
    return NextResponse.json({ ok: true, data: row });
  } catch (e) {
    if (e instanceof UploadError) return reject(e.message);
    console.error("Upload completion failed", e);
    return NextResponse.json({ ok: false, error: "Upload could not be saved." }, { status: 500 });
  }
}
