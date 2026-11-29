import "server-only";
import { localDriver } from "./local";
import { cloudinaryDriver } from "./cloudinary";

export type StoredFile = { url: string; key: string };

export interface StorageDriver {
  name: "local" | "cloudinary";
  /** Saves a file. `folder` is e.g. the venture slug; `filename` must already be safe. */
  put(opts: { folder: string; filename: string; body: Buffer; contentType: string }): Promise<StoredFile>;
  /** Deletes a file by the key returned from put(). Missing files are ignored. */
  remove(key: string): Promise<void>;
}

export type DriverName = StorageDriver["name"];

/** Selected by STORAGE_DRIVER ("local" | "cloudinary"). Defaults to local. */
export function storageDriverName(): DriverName {
  return process.env.STORAGE_DRIVER === "cloudinary" ? "cloudinary" : "local";
}

export function getStorage(): StorageDriver {
  return storageDriverName() === "cloudinary" ? cloudinaryDriver : localDriver;
}

/** Deletes files by key, whichever driver stored them. Never throws. */
export async function removeStoredFiles(keys: unknown): Promise<void> {
  if (!Array.isArray(keys)) return;
  await Promise.all(
    keys
      .filter((k): k is string => typeof k === "string" && k.length > 0)
      .map(async (k) => {
        try {
          if (k.startsWith("local:")) await localDriver.remove(k);
          else if (k.startsWith("cloudinary:")) await cloudinaryDriver.remove(k);
        } catch (e) {
          console.error("Could not delete stored file", k, e);
        }
      }),
  );
}

/** Lower-case, URL-safe file/folder segment. */
export function safeSegment(s: string, fallback = "file"): string {
  const out = s
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  return out || fallback;
}

export function uniqueStem(originalName: string): string {
  const stem = safeSegment(originalName.replace(/\.[^.]+$/, ""), "upload");
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}-${stem}`;
}
