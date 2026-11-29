import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import type { StorageDriver } from "./index";

/**
 * Cloudinary driver (production on Vercel). Files live under the "tirumalesh/" folder.
 * Key format: cloudinary:<resource_type>:<public_id>
 */
const ROOT_FOLDER = "tirumalesh";
let configured = false;

export function cloudinaryConfig() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud_name || !api_key || !api_secret) {
    throw new Error("Cloudinary is selected (STORAGE_DRIVER=cloudinary) but CLOUDINARY_* variables are missing.");
  }
  if (!configured) {
    cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
    configured = true;
  }
  return { cloud_name, api_key, api_secret };
}

export const cloudinaryFolder = (folder: string) => `${ROOT_FOLDER}/${folder}`;

export const cloudinaryDriver: StorageDriver = {
  name: "cloudinary",
  async put({ folder, filename, body, contentType }) {
    cloudinaryConfig();
    const resource_type = contentType.startsWith("image/") ? "image" : "raw";
    const public_id = resource_type === "raw" ? filename : filename.replace(/\.[^.]+$/, "");
    const res = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: cloudinaryFolder(folder), public_id, resource_type, overwrite: false }, (err, r) =>
          err || !r ? reject(err ?? new Error("Upload failed")) : resolve(r),
        )
        .end(body);
    });
    return { url: res.secure_url, key: `cloudinary:${resource_type}:${res.public_id}` };
  },
  async remove(key) {
    cloudinaryConfig();
    const [, resource_type, ...rest] = key.split(":");
    await cloudinary.uploader.destroy(rest.join(":"), { resource_type, invalidate: true });
  },
};

/* ---------- direct browser → Cloudinary uploads (avoids Vercel's 4.5 MB request limit) ---------- */

export function signDirectUpload(folder: string) {
  const { cloud_name, api_key, api_secret } = cloudinaryConfig();
  const timestamp = Math.round(Date.now() / 1000);
  const params = { folder: cloudinaryFolder(folder), timestamp };
  const signature = cloudinary.utils.api_sign_request(params, api_secret);
  return { cloudName: cloud_name, apiKey: api_key, timestamp, signature, folder: params.folder };
}

export type CloudinaryResource = {
  public_id: string;
  resource_type: "image" | "raw";
  format?: string;
  bytes: number;
  width?: number;
  height?: number;
  secure_url: string;
  folder?: string;
};

/** Looks the uploaded file up server-side, so the browser cannot fake its size or type. */
export async function fetchResource(publicId: string, resourceType: "image" | "raw"): Promise<CloudinaryResource> {
  cloudinaryConfig();
  return (await cloudinary.api.resource(publicId, { resource_type: resourceType })) as CloudinaryResource;
}

/** WebP variant resized to fit within `width` — never cropped. */
export function cloudinaryVariant(publicId: string, width: number, quality: number): string {
  cloudinaryConfig();
  return cloudinary.url(publicId, {
    secure: true,
    format: "webp",
    transformation: [{ width, crop: "limit", quality }],
  });
}

export async function destroyResource(publicId: string, resourceType: "image" | "raw") {
  cloudinaryConfig();
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true }).catch(() => {});
}
