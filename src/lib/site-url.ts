/**
 * Public site address for metadata, Open Graph, JSON-LD and the sitemap.
 * Always comes from NEXT_PUBLIC_SITE_URL — never a localhost URL.
 */
const FALLBACK = "https://tirumaleshproperty.vercel.app";

function resolve(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");
  if (!raw || /localhost|127\.0\.0\.1/.test(raw)) return FALLBACK;
  return raw;
}

export const SITE_URL = resolve();

export const absoluteUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
