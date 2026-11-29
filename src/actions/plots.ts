"use server";

import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/server";
import { PLOT_STATUSES, type PlotStatusKey } from "@/lib/format";
import { revalidateVentures } from "@/lib/revalidate";
import { fieldErrors, plotSchema, type ActionResult, type PlotInput } from "@/lib/validation";

async function phaseOk(ventureId: number, phaseId: number | null | undefined) {
  return !phaseId || (await prisma.venturePhase.count({ where: { id: phaseId, ventureId } })) > 0;
}

async function touch(ventureId: number, by: string) {
  const v = await prisma.venture.update({ where: { id: ventureId }, data: { updatedBy: by }, select: { slug: true } });
  revalidateVentures(v.slug);
}

export async function createPlot(ventureId: number, input: PlotInput): Promise<ActionResult<{ id: number }>> {
  const admin = await requireAdmin();
  const parsed = plotSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  if (!(await phaseOk(ventureId, parsed.data.phaseId))) return { ok: false, error: "Choose a phase of this venture.", fieldErrors: { phaseId: "Invalid phase" } };
  const exists = await prisma.plot.findUnique({ where: { ventureId_plotNumber: { ventureId, plotNumber: parsed.data.plotNumber } } });
  if (exists) return { ok: false, error: "This plot number already exists.", fieldErrors: { plotNumber: "Already exists in this venture" } };
  const max = await prisma.plot.aggregate({ where: { ventureId }, _max: { sortOrder: true } });
  const p = await prisma.plot.create({
    data: { ...parsed.data, ventureId, sortOrder: (max._max.sortOrder ?? 0) + 1, updatedBy: admin.email },
  });
  await touch(ventureId, admin.email);
  return { ok: true, data: { id: p.id }, message: `Plot ${p.plotNumber} added.` };
}

export async function updatePlot(id: number, input: PlotInput): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = plotSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  const old = await prisma.plot.findUnique({ where: { id } });
  if (!old) return { ok: false, error: "Plot not found." };
  if (!(await phaseOk(old.ventureId, parsed.data.phaseId))) return { ok: false, error: "Choose a phase of this venture.", fieldErrors: { phaseId: "Invalid phase" } };
  if (parsed.data.plotNumber !== old.plotNumber) {
    const clash = await prisma.plot.findUnique({ where: { ventureId_plotNumber: { ventureId: old.ventureId, plotNumber: parsed.data.plotNumber } } });
    if (clash) return { ok: false, error: "This plot number already exists.", fieldErrors: { plotNumber: "Already exists in this venture" } };
  }
  await prisma.plot.update({ where: { id }, data: { ...parsed.data, updatedBy: admin.email } });
  await touch(old.ventureId, admin.email);
  return { ok: true, message: `Plot ${parsed.data.plotNumber} saved.` };
}

export async function setPlotStatus(ids: number[], status: PlotStatusKey): Promise<ActionResult<{ count: number }>> {
  const admin = await requireAdmin();
  if (!PLOT_STATUSES.includes(status) || !ids.length || !ids.every(Number.isInteger)) return { ok: false, error: "Invalid request." };
  const plots = await prisma.plot.findMany({ where: { id: { in: ids } }, select: { ventureId: true } });
  const r = await prisma.plot.updateMany({ where: { id: { in: ids } }, data: { status, updatedBy: admin.email } });
  for (const vid of new Set(plots.map((p) => p.ventureId))) await touch(vid, admin.email);
  return { ok: true, data: { count: r.count }, message: `${r.count} plot${r.count === 1 ? "" : "s"} marked ${status.toLowerCase()}.` };
}

export async function deletePlots(ids: number[]): Promise<ActionResult<{ count: number }>> {
  const admin = await requireAdmin();
  if (!ids.length || !ids.every(Number.isInteger)) return { ok: false, error: "Invalid request." };
  const plots = await prisma.plot.findMany({ where: { id: { in: ids } }, select: { ventureId: true } });
  const r = await prisma.plot.deleteMany({ where: { id: { in: ids } } });
  for (const vid of new Set(plots.map((p) => p.ventureId))) await touch(vid, admin.email);
  return { ok: true, data: { count: r.count }, message: `${r.count} plot${r.count === 1 ? "" : "s"} deleted.` };
}
