import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

/** Cache tags used by the public data queries in src/lib/queries.ts. */
export const TAGS = {
  ventures: "ventures",
  settings: "settings",
  locations: "locations",
  gallery: "gallery",
} as const;

/**
 * Call after every admin save. Clears the cached data AND the rendered pages that show it,
 * so changes appear on the public site within seconds.
 */
export function revalidateVentures(...slugs: (string | null | undefined)[]) {
  revalidateTag(TAGS.ventures);
  revalidateTag(TAGS.gallery);
  for (const p of ["/", "/ventures", "/gallery", "/locations", "/contact", "/sitemap.xml"]) revalidatePath(p);
  for (const s of slugs) if (s) revalidatePath(`/ventures/${s}`);
}

export function revalidateSettings() {
  revalidateTag(TAGS.settings);
  revalidatePath("/", "layout");
}

export function revalidateLocations() {
  revalidateTag(TAGS.locations);
  revalidatePath("/");
  revalidatePath("/locations");
}

export function revalidateGallery() {
  revalidateTag(TAGS.gallery);
  revalidatePath("/");
  revalidatePath("/gallery");
}
