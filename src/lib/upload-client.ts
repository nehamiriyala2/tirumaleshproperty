"use client";

import type { UploadTarget } from "./validation";

export type UploadResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

export const MAX_UPLOAD_MB = 15;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
export const PDF_ACCEPT = "application/pdf";

/**
 * Uploads one file with progress, whichever storage driver the server uses.
 * Local: file → /api/admin/uploads. Cloudinary: signed direct upload → /api/admin/uploads/complete.
 */
export async function uploadFile<T = unknown>(
  file: File,
  target: UploadTarget,
  onProgress?: (percent: number) => void,
): Promise<UploadResult<T>> {
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return { ok: false, error: `${file.name} is larger than ${MAX_UPLOAD_MB} MB.` };

  const sign = await postJson("/api/admin/uploads/sign", {
    target,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || "application/octet-stream",
  });
  if (!sign.ok) return { ok: false, error: sign.error ?? "Upload refused." };

  if (sign.mode === "server") {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("target", JSON.stringify(target));
    const r = await xhr("/api/admin/uploads", fd, onProgress);
    return r.ok ? { ok: true, data: r.data as T } : { ok: false, error: r.error ?? "Upload failed." };
  }

  const fd = new FormData();
  for (const [k, v] of Object.entries(sign.fields as Record<string, string>)) fd.append(k, v);
  fd.append("file", file);
  const up = await xhr(sign.uploadUrl as string, fd, (p) => onProgress?.(Math.min(p, 95)));
  if (!up.public_id) return { ok: false, error: (up.error as { message?: string })?.message ?? "Upload to Cloudinary failed." };
  const done = await postJson("/api/admin/uploads/complete", {
    target,
    publicId: up.public_id,
    resourceType: sign.resourceType,
    originalName: file.name,
  });
  onProgress?.(100);
  return done.ok ? { ok: true, data: done.data as T } : { ok: false, error: done.error ?? "Upload could not be saved." };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

async function postJson(url: string, body: unknown): Promise<Json> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.status === 401) return { ok: false, error: "Your session has expired. Please log in again." };
    return (await res.json()) as Json;
  } catch {
    return { ok: false, error: "Network error. Check your connection and try again." };
  }
}

function xhr(url: string, body: FormData, onProgress?: (p: number) => void): Promise<Json> {
  return new Promise((resolve) => {
    const x = new XMLHttpRequest();
    x.open("POST", url);
    x.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    x.onload = () => {
      try {
        const data = JSON.parse(x.responseText) as Json;
        if (x.status === 401) resolve({ ok: false, error: "Your session has expired. Please log in again." });
        else resolve(data);
      } catch {
        resolve({ ok: false, error: x.status === 413 ? "File is too large." : `Upload failed (${x.status}).` });
      }
    };
    x.onerror = () => resolve({ ok: false, error: "Network error during upload." });
    x.send(body);
  });
}
