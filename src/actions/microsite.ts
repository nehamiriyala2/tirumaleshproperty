"use server";

/**
 * Venture microsite content: stat tiles, "why invest" cards, near-by list, brochure,
 * phases/blocks and layout hotspots. Every action verifies the admin session.
 */
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/server";
import { revalidateVentures } from "@/lib/revalidate";
import { removeStoredFiles } from "@/lib/storage";
import {
  fieldErrors,
  hotspotsSchema,
  nearbySchema,
  phaseNameSchema,
  statsSchema,
  whyCardsSchema,
  type ActionResult,
  type HotspotInput,
} from "@/lib/validation";
import type { z } from "zod";

async function touch(ventureId: number, by: string) {
  const v = await prisma.venture.update({ where: { id: ventureId }, data: { updatedBy: by }, select: { slug: true } });
  revalidateVentures(v.slug);
}

async function ventureExists(id: number) {
  return Number.isInteger(id) && (await prisma.venture.count({ where: { id } })) > 0;
}

/* ---------------------------------------------------------------- lists (replace-all saves) */

export async function saveVentureStats(ventureId: number, rows: z.input<typeof statsSchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!(await ventureExists(ventureId))) return { ok: false, error: "Venture not found." };
  const parsed = statsSchema.safeParse(rows);
  if (!parsed.success) return { ok: false, error: "Please check the stat rows.", fieldErrors: fieldErrors(parsed.error) };
  await prisma.$transaction([
    prisma.ventureStat.deleteMany({ where: { ventureId } }),
    prisma.ventureStat.createMany({
      data: parsed.data.map((r, i) => ({ ...r, ventureId, displayOrder: i + 1, updatedBy: admin.email })),
    }),
  ]);
  await touch(ventureId, admin.email);
  return { ok: true, message: "Project stats saved." };
}

export async function saveWhyCards(ventureId: number, rows: z.input<typeof whyCardsSchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!(await ventureExists(ventureId))) return { ok: false, error: "Venture not found." };
  const parsed = whyCardsSchema.safeParse(rows);
  if (!parsed.success) return { ok: false, error: "Please check the cards.", fieldErrors: fieldErrors(parsed.error) };
  await prisma.$transaction([
    prisma.ventureWhyCard.deleteMany({ where: { ventureId } }),
    prisma.ventureWhyCard.createMany({
      data: parsed.data.map((r, i) => ({ ...r, ventureId, displayOrder: i + 1, updatedBy: admin.email })),
    }),
  ]);
  await touch(ventureId, admin.email);
  return { ok: true, message: "Why-invest cards saved." };
}

export async function saveNearby(ventureId: number, rows: z.input<typeof nearbySchema>): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!(await ventureExists(ventureId))) return { ok: false, error: "Venture not found." };
  const parsed = nearbySchema.safeParse(rows);
  if (!parsed.success) return { ok: false, error: "Please check the near-by rows.", fieldErrors: fieldErrors(parsed.error) };
  await prisma.$transaction([
    prisma.ventureNearby.deleteMany({ where: { ventureId } }),
    prisma.ventureNearby.createMany({
      data: parsed.data.map((r, i) => ({ ...r, ventureId, displayOrder: i + 1, updatedBy: admin.email })),
    }),
  ]);
  await touch(ventureId, admin.email);
  return { ok: true, message: "Near-by list saved." };
}

/* ---------------------------------------------------------------- brochure */

export async function removeBrochure(ventureId: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const v = await prisma.venture.findUnique({ where: { id: ventureId }, select: { brochureStorageKeys: true } });
  if (!v) return { ok: false, error: "Venture not found." };
  await prisma.venture.update({
    where: { id: ventureId },
    data: { brochureUrl: null, brochureMime: null, brochurePreviewUrl: null, brochureStorageKeys: [], updatedBy: admin.email },
  });
  await removeStoredFiles(v.brochureStorageKeys);
  await touch(ventureId, admin.email);
  return { ok: true, message: "Brochure removed." };
}

/* ---------------------------------------------------------------- phases */

export async function createPhase(ventureId: number, name: string): Promise<ActionResult<{ id: number }>> {
  const admin = await requireAdmin();
  if (!(await ventureExists(ventureId))) return { ok: false, error: "Venture not found." };
  const parsed = phaseNameSchema.safeParse(name);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const max = await prisma.venturePhase.aggregate({ where: { ventureId }, _max: { displayOrder: true } });
  const p = await prisma.venturePhase.create({
    data: { ventureId, name: parsed.data, displayOrder: (max._max.displayOrder ?? 0) + 1, updatedBy: admin.email },
  });
  await touch(ventureId, admin.email);
  return { ok: true, data: { id: p.id }, message: `${p.name} added.` };
}

export async function renamePhase(phaseId: number, name: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = phaseNameSchema.safeParse(name);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const p = await prisma.venturePhase.update({ where: { id: phaseId }, data: { name: parsed.data, updatedBy: admin.email } }).catch(() => null);
  if (!p) return { ok: false, error: "Phase not found." };
  await touch(p.ventureId, admin.email);
  return { ok: true, message: "Phase renamed." };
}

export async function reorderPhases(ventureId: number, ids: number[]): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!ids.every(Number.isInteger)) return { ok: false, error: "Invalid order." };
  await prisma.$transaction(
    ids.map((id, i) => prisma.venturePhase.updateMany({ where: { id, ventureId }, data: { displayOrder: i + 1, updatedBy: admin.email } })),
  );
  await touch(ventureId, admin.email);
  return { ok: true, message: "Order saved." };
}

/** Deletes the phase and its hotspots. Its plots are kept (moved to "no phase"). */
export async function deletePhase(phaseId: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const p = await prisma.venturePhase.findUnique({ where: { id: phaseId } });
  if (!p) return { ok: false, error: "Phase not found." };
  await prisma.venturePhase.delete({ where: { id: phaseId } });
  await removeStoredFiles(p.storageKeys);
  await touch(p.ventureId, admin.email);
  return { ok: true, message: `${p.name} deleted. Its plots were kept.` };
}

export async function removePhaseImage(phaseId: number): Promise<ActionResult> {
  const admin = await requireAdmin();
  const p = await prisma.venturePhase.findUnique({ where: { id: phaseId } });
  if (!p) return { ok: false, error: "Phase not found." };
  await prisma.venturePhase.update({
    where: { id: phaseId },
    data: { layoutImageUrl: null, layoutImageLarge: null, layoutImageWidth: null, layoutImageHeight: null, storageKeys: [], updatedBy: admin.email },
  });
  await removeStoredFiles(p.storageKeys);
  await touch(p.ventureId, admin.email);
  return { ok: true, message: "Layout image removed." };
}

/* ---------------------------------------------------------------- hotspots */

/**
 * Replaces all hotspots of a phase. Each shape names its plot by number; plot numbers that
 * don't exist yet are created as Available plots in this phase, and existing plots are moved
 * into this phase.
 */
export async function saveHotspots(
  phaseId: number,
  shapes: HotspotInput[],
): Promise<ActionResult<{ saved: number; createdPlots: number }>> {
  const admin = await requireAdmin();
  const phase = await prisma.venturePhase.findUnique({ where: { id: phaseId } });
  if (!phase) return { ok: false, error: "Phase not found." };
  const parsed = hotspotsSchema.safeParse(shapes);
  if (!parsed.success) return { ok: false, error: "Some shapes are invalid. Every shape needs a plot number." };

  const numbers = Array.from(new Set(parsed.data.map((s) => s.plotNumber)));
  let createdPlots = 0;

  await prisma.$transaction(
    async (tx) => {
      const existing = await tx.plot.findMany({
        where: { ventureId: phase.ventureId, plotNumber: { in: numbers } },
        select: { id: true, plotNumber: true },
      });
      const idByNumber = new Map(existing.map((p) => [p.plotNumber, p.id]));
      const max = await tx.plot.aggregate({ where: { ventureId: phase.ventureId }, _max: { sortOrder: true } });
      let order = max._max.sortOrder ?? 0;
      for (const n of numbers) {
        if (idByNumber.has(n)) continue;
        const p = await tx.plot.create({
          data: { ventureId: phase.ventureId, phaseId, plotNumber: n, status: "AVAILABLE", sortOrder: ++order, updatedBy: admin.email },
        });
        idByNumber.set(n, p.id);
        createdPlots++;
      }
      await tx.plot.updateMany({ where: { id: { in: existing.map((p) => p.id) } }, data: { phaseId, updatedBy: admin.email } });
      await tx.plotHotspot.deleteMany({ where: { phaseId } });
      if (parsed.data.length) {
        await tx.plotHotspot.createMany({
          data: parsed.data.map((s) => ({
            phaseId,
            plotId: idByNumber.get(s.plotNumber)!,
            shapeType: s.shape,
            coords: s.coords,
            updatedBy: admin.email,
          })),
        });
      }
    },
    { timeout: 60_000 },
  );

  await touch(phase.ventureId, admin.email);
  return {
    ok: true,
    data: { saved: parsed.data.length, createdPlots },
    message: `Saved ${parsed.data.length} shape${parsed.data.length === 1 ? "" : "s"}${createdPlots ? ` and created ${createdPlots} new plot${createdPlots === 1 ? "" : "s"}` : ""}.`,
  };
}
