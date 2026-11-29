import "server-only";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StorageDriver } from "./index";

/**
 * Local driver: files go to public/uploads/<folder>/<filename> and are served from /uploads/...
 * For local development (XAMPP) or a server with a persistent disk. Not for Vercel.
 */
const ROOT = path.join(process.cwd(), "public", "uploads");

function resolveInside(rel: string): string {
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep)) throw new Error("Invalid storage path");
  return full;
}

export const localDriver: StorageDriver = {
  name: "local",
  async put({ folder, filename, body }) {
    const rel = `${folder}/${filename}`;
    const full = resolveInside(rel);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, body);
    return { url: `/uploads/${rel}`, key: `local:${rel}` };
  },
  async remove(key) {
    const rel = key.replace(/^local:/, "");
    try {
      await unlink(resolveInside(rel));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  },
};
