import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Enquiry } from "./enquiry-schema";

/**
 * File-backed enquiry store (data/enquiries.json).
 * Works on any Node host (VPS, cPanel Node app, `next start`).
 * For serverless hosting, swap these two functions for a database
 * (e.g. Postgres/Supabase) — the API route does not need to change.
 */
const FILE = path.join(process.cwd(), "data", "enquiries.json");

export type StoredEnquiry = Omit<Enquiry, "website"> & {
  id: string;
  createdAt: string;
  ip?: string;
  userAgent?: string;
};

let queue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<StoredEnquiry[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as StoredEnquiry[];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

export function saveEnquiry(
  data: Enquiry,
  meta: { ip?: string; userAgent?: string },
): Promise<StoredEnquiry> {
  const { website: _hp, ...rest } = data;
  const record: StoredEnquiry = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...rest,
    ...meta,
  };
  // Serialise writes so concurrent submissions never overwrite each other.
  const task = queue.then(async () => {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const all = await readAll();
    all.push(record);
    const tmp = `${FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(all, null, 2), "utf8");
    await fs.rename(tmp, FILE);
    return record;
  });
  queue = task.catch(() => undefined);
  return task;
}

export async function listEnquiries(): Promise<StoredEnquiry[]> {
  await queue;
  return (await readAll()).reverse();
}
