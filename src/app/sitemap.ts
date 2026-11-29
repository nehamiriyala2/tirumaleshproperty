import type { MetadataRoute } from "next";
import { getPublishedSlugs } from "@/lib/queries";
import { SITE_URL } from "@/lib/site-url";

// Built per request from the database (not at build time), cached via the "ventures" tag.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ventures = await getPublishedSlugs();
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...["/ventures", "/locations", "/gallery", "/about", "/contact"].map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...ventures.map((v) => ({
      url: `${SITE_URL}/ventures/${v.slug}`,
      lastModified: new Date(v.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, priority: 0.2 },
    { url: `${SITE_URL}/terms`, lastModified: now, priority: 0.2 },
  ];
}
