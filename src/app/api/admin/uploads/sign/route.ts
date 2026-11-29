import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminForApi } from "@/lib/auth/server";
import { IMAGE_MIME, MAX_UPLOAD_BYTES, PDF_MIME, UploadError } from "@/lib/images";
import { storageDriverName } from "@/lib/storage";
import { signDirectUpload } from "@/lib/storage/cloudinary";
import { folderForTarget, targetAccepts } from "@/lib/uploads";
import { uploadTargetSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  target: uploadTargetSchema,
  fileName: z.string().max(300),
  fileSize: z.number().int().positive(),
  mimeType: z.string().max(100),
});

/**
 * Step 1 of every upload. Validates type/size and tells the browser where to send the file:
 * - local driver → { mode: "server" }: POST the file to /api/admin/uploads
 * - cloudinary   → { mode: "direct", ... }: a signed request straight to Cloudinary (no Vercel body limit),
 *   followed by /api/admin/uploads/complete.
 */
export async function POST(req: Request) {
  const admin = await getAdminForApi(req);
  if (!admin) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  const { target, fileSize, mimeType } = parsed.data;

  if (fileSize > MAX_UPLOAD_BYTES) return NextResponse.json({ ok: false, error: "File is larger than 15 MB." }, { status: 413 });
  const accepts = targetAccepts(target);
  const isPdf = mimeType === PDF_MIME;
  const isImage = (IMAGE_MIME as readonly string[]).includes(mimeType);
  const allowed = accepts === "pdf" ? isPdf : accepts === "image" ? isImage : isPdf || isImage;
  if (!allowed) {
    const msg =
      accepts === "pdf"
        ? "Only PDF files are allowed here."
        : accepts === "image"
          ? "Only JPG, PNG, WebP or AVIF images are allowed."
          : "Upload a PDF or a JPG, PNG, WebP or AVIF image.";
    return NextResponse.json({ ok: false, error: msg }, { status: 415 });
  }
  const wantsPdf = isPdf;

  if (storageDriverName() === "local") return NextResponse.json({ ok: true, mode: "server" });

  try {
    const folder = await folderForTarget(target);
    const resourceType = wantsPdf ? "raw" : "image";
    const s = signDirectUpload(folder);
    return NextResponse.json({
      ok: true,
      mode: "direct",
      resourceType,
      uploadUrl: `https://api.cloudinary.com/v1_1/${s.cloudName}/${resourceType}/upload`,
      fields: { api_key: s.apiKey, timestamp: String(s.timestamp), signature: s.signature, folder: s.folder },
    });
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ ok: false, error: e.message }, { status: 400 });
    console.error("Upload signing failed", e);
    return NextResponse.json({ ok: false, error: "Uploads are not configured correctly." }, { status: 500 });
  }
}
