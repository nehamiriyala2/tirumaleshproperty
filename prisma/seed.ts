/**
 * `npm run db:seed` — inserts the starter content when it is missing.
 * Safe to run more than once: existing rows (matched by slug / key) are left untouched.
 */
import { PrismaClient } from "@prisma/client";
import {
  amenities,
  defaultPhase,
  defaultWhyCards,
  galleryItems,
  locations,
  nearbyFromHighlights,
  siteSettings,
  ventures,
} from "./seed-data";

const prisma = new PrismaClient();

async function main() {
  for (const [i, a] of amenities.entries()) {
    await prisma.amenity.upsert({ where: { key: a.key }, update: {}, create: { ...a, sortOrder: i + 1 } });
  }
  const amenityIds = new Map((await prisma.amenity.findMany()).map((a) => [a.key, a.id]));

  for (const v of ventures) {
    const exists = await prisma.venture.findUnique({ where: { slug: v.slug } });
    if (exists) {
      console.log(`skip venture ${v.slug} (already exists)`);
      continue;
    }
    const { amenities: keys = [], images = [], plots = [], highlights, stats = [], brochure, nearby, ...fields } = v;
    const phase = defaultPhase(v);
    const created = await prisma.venture.create({
      data: {
        ...fields,
        highlights: highlights ?? [],
        brochureUrl: brochure ?? null,
        brochureMime: brochure ? (brochure.endsWith(".pdf") ? "application/pdf" : "image/webp") : null,
        brochurePreviewUrl: brochure && !brochure.endsWith(".pdf") ? brochure : null,
        updatedBy: "seed",
        amenities: { create: keys.map((k) => ({ amenityId: amenityIds.get(k)! })) },
        images: { create: images.map((im, n) => ({ ...im, sortOrder: n + 1, updatedBy: "seed" })) },
        stats: { create: stats.map((s, n) => ({ ...s, displayOrder: n + 1, updatedBy: "seed" })) },
        whyCards: { create: defaultWhyCards.map((c, n) => ({ ...c, displayOrder: n + 1, updatedBy: "seed" })) },
        nearby: {
          create: (nearby ?? nearbyFromHighlights(highlights)).map((x, n) => ({ ...x, displayOrder: n + 1, updatedBy: "seed" })),
        },
        phases: phase
          ? {
              create: {
                name: phase.name,
                layoutImageUrl: phase.image.url,
                layoutImageLarge: phase.image.url,
                layoutImageWidth: phase.image.width,
                layoutImageHeight: phase.image.height,
                displayOrder: 1,
                updatedBy: "seed",
              },
            }
          : undefined,
      },
      include: { phases: true },
    });
    const phaseId = created.phases[0]?.id ?? null;
    if (plots.length) {
      await prisma.plot.createMany({
        data: plots.map((p, n) => ({ ...p, ventureId: created.id, phaseId, sortOrder: n + 1, updatedBy: "seed" })),
      });
    }
    console.log(`created venture ${v.slug}`);
  }

  for (const [i, l] of locations.entries()) {
    await prisma.location.upsert({ where: { slug: l.slug }, update: {}, create: { ...l, sortOrder: i + 1, updatedBy: "seed" } });
  }

  if ((await prisma.galleryItem.count()) === 0) {
    await prisma.galleryItem.createMany({
      data: galleryItems.map((g, i) => ({ ...g, sortOrder: i + 1, updatedBy: "seed" })),
    });
  }

  await prisma.siteSetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...siteSettings, updatedBy: "seed" } });
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
