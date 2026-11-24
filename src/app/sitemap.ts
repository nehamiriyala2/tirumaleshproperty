import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { ventures } from "@/data/ventures";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, priority: 1 },
    ...["/about", "/ventures", "/locations", "/gallery", "/contact"].map((p) => ({ url: `${site.url}${p}`, lastModified: now, priority: 0.9 })),
    ...ventures.map((v) => ({ url: `${site.url}/ventures/${v.slug}`, lastModified: now, priority: 0.8 })),
    { url: `${site.url}/privacy-policy`, lastModified: now, priority: 0.2 },
    { url: `${site.url}/terms`, lastModified: now, priority: 0.2 },
  ];
}
