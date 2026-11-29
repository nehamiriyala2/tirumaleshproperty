import { NextResponse } from "next/server";
import { getAdminForApi } from "@/lib/auth/server";
import { MAX_UPLOAD_BYTES, PDF_MIME, UploadError, assertPdf, processImage } from "@/lib/images";
import { getStorage, uniqueStem } from "@/lib/storage";
import { folderForTarget, persistUpload, targetAccepts, type Asset } from "@/lib/uploads";
import { uploadTargetSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Server-side upload (multipart/form-data: `file` + `target` JSON).
 * Used with STORAGE_DRIVER=local. Stores the original untouched plus thumb/medium/large WebP variants.
 */
export async function POST(req: Request) {
  const admin = await getAdminForApi(req);
  if (!admin) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Upload could not be read." }, { status: 400 });
  }
  const file = form.get("file");
  const target = uploadTargetSchema.safeParse(safeJson(form.get("target")));
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "No file received." }, { status: 400 });
  if (!target.success) return NextResponse.json({ ok: false, error: "Invalid upload target." }, { status: 400 });
  if (file.size === 0) return NextResponse.json({ ok: false, error: "The file is empty." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ ok: false, error: "File is larger than 15 MB." }, { status: 413 });
  }

  const storage = getStorage();
  const written: string[] = [];
  try {
    const body = Buffer.from(await file.arrayBuffer());
    const folder = await folderForTarget(target.data);
    const stem = uniqueStem(file.name);
    let asset: Asset;

    const accepts = targetAccepts(target.data);
    const isPdf = body.subarray(0, 5).toString("latin1") === "%PDF-";
    if (accepts === "pdf" || (accepts === "either" && isPdf)) {
      assertPdf(body);
      const f = await storage.put({ folder, filename: `${stem}.pdf`, body, contentType: PDF_MIME });
      written.push(f.key);
      asset = { kind: "file", url: f.url, bytes: body.length, mimeType: PDF_MIME, keys: written };
    } else {
      const img = await processImage(body);
      const original = await storage.put({ folder, filename: `${stem}.${img.ext}`, body, contentType: img.mimeType });
      written.push(original.key);
      const urls: Record<string, string> = {};
      for (const v of img.variants) {
        const f = await storage.put({ folder, filename: `${stem}-${v.name}.webp`, body: v.body, contentType: "image/webp" });
        written.push(f.key);
        urls[v.name] = f.url;
      }
      asset = {
        kind: "image",
        url: original.url,
        urlLarge: urls.large,
        urlMedium: urls.medium,
        urlThumb: urls.thumb,
        width: img.width,
        height: img.height,
        bytes: body.length,
        mimeType: img.mimeType,
        keys: written,
      };
    }

    const row = await persistUpload(target.data, asset, admin, file.name);
    return NextResponse.json({ ok: true, data: row });
  } catch (e) {
    if (written.length) {
      const { removeStoredFiles } = await import("@/lib/storage");
      await removeStoredFiles(written);
    }
    if (e instanceof UploadError) return NextResponse.json({ ok: false, error: e.message }, { status: 400 });
    console.error("Upload failed", e);
    return NextResponse.json({ ok: false, error: "Upload failed. Please try again." }, { status: 500 });
  }
}

function safeJson(v: FormDataEntryValue | null): unknown {
  if (typeof v !== "string") return null;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
}
