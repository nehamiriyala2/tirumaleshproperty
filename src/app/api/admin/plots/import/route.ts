import { NextResponse } from "next/server";
import Papa from "papaparse";
import { prisma } from "@/lib/db";
import { getAdminForApi } from "@/lib/auth/server";
import { revalidateVentures } from "@/lib/revalidate";
import { plotSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CSV_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 5000;

/**
 * Bulk plot import. multipart/form-data: `file` (CSV), `ventureId`, `mode` = "upsert" | "replace".
 * upsert: adds new plot numbers and updates existing ones. replace: deletes all plots first.
 * Nothing is saved if any row is invalid — the response lists the row errors.
 */
export async function POST(req: Request) {
  const admin = await getAdminForApi(req);
  if (!admin) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const ventureId = Number(form?.get("ventureId"));
  const mode = form?.get("mode") === "replace" ? "replace" : "upsert";
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "Choose a CSV file." }, { status: 400 });
  if (file.size > MAX_CSV_BYTES) return NextResponse.json({ ok: false, error: "CSV is larger than 2 MB." }, { status: 413 });
  const venture = Number.isInteger(ventureId) ? await prisma.venture.findUnique({ where: { id: ventureId }, select: { id: true, slug: true } }) : null;
  if (!venture) return NextResponse.json({ ok: false, error: "Venture not found." }, { status: 404 });

  const text = (await file.text()).replace(/^﻿/, "");
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim().toLowerCase().replace(/[\s-]+/g, "_"),
  });
  if (!parsed.meta.fields?.includes("plot_number")) {
    return NextResponse.json({ ok: false, error: "The CSV needs a plot_number column. Download the template to see the format." }, { status: 400 });
  }
  if (parsed.data.length > MAX_ROWS) return NextResponse.json({ ok: false, error: `At most ${MAX_ROWS} rows per import.` }, { status: 400 });

  const errors: string[] = [];
  const seen = new Set<string>();
  const rows = parsed.data.flatMap((r, i) => {
    const line = i + 2;
    const status = (r.status ?? "").trim().toUpperCase() || "AVAILABLE";
    const res = plotSchema.safeParse({
      plotNumber: r.plot_number?.replace(/^'/, ""),
      sizeSqYd: r.size_sq_yd,
      sizeSqFt: r.size_sq_ft,
      facing: r.facing,
      dimensions: r.dimensions,
      priceText: r.price_text,
      priceValue: r.price_value,
      status,
      isCorner: /^(yes|y|true|1)$/i.test((r.is_corner ?? "").trim()),
      notes: r.notes,
    });
    if (!res.success) {
      errors.push(`Row ${line}: ${res.error.issues.map((x) => `${x.path.join(".") || "row"} — ${x.message}`).join("; ")}`);
      return [];
    }
    if (seen.has(res.data.plotNumber)) {
      errors.push(`Row ${line}: plot ${res.data.plotNumber} appears twice in the file`);
      return [];
    }
    seen.add(res.data.plotNumber);
    const phaseName = (r.phase ?? "").trim().slice(0, 80);
    return [{ ...res.data, phaseName, sortOrder: i + 1 }];
  });

  if (errors.length) return NextResponse.json({ ok: false, error: `${errors.length} row(s) have problems. Nothing was imported.`, errors: errors.slice(0, 50) }, { status: 400 });
  if (!rows.length) return NextResponse.json({ ok: false, error: "The CSV has no plot rows." }, { status: 400 });

  let created = 0;
  let updated = 0;
  await prisma.$transaction(
    async (tx) => {
      if (mode === "replace") await tx.plot.deleteMany({ where: { ventureId: venture.id } });
      const existing = new Set(
        (await tx.plot.findMany({ where: { ventureId: venture.id }, select: { plotNumber: true } })).map((p) => p.plotNumber),
      );
      // "phase" column → phase id (matched by name, case-insensitive; new names create a phase).
      const phases = await tx.venturePhase.findMany({ where: { ventureId: venture.id }, select: { id: true, name: true, displayOrder: true } });
      const phaseId = new Map(phases.map((p) => [p.name.toLowerCase(), p.id]));
      let phaseOrder = Math.max(0, ...phases.map((p) => p.displayOrder));
      for (const name of new Set(rows.map((r) => r.phaseName).filter(Boolean))) {
        if (phaseId.has(name.toLowerCase())) continue;
        const p = await tx.venturePhase.create({
          data: { ventureId: venture.id, name, displayOrder: ++phaseOrder, updatedBy: admin.email },
        });
        phaseId.set(name.toLowerCase(), p.id);
      }
      for (const { phaseName, ...r } of rows) {
        const data = {
          ...r,
          // Empty phase cell: leave an existing plot's phase unchanged.
          phaseId: phaseName ? phaseId.get(phaseName.toLowerCase())! : undefined,
          updatedBy: admin.email,
        };
        if (existing.has(r.plotNumber)) {
          await tx.plot.update({ where: { ventureId_plotNumber: { ventureId: venture.id, plotNumber: r.plotNumber } }, data });
          updated++;
        } else {
          await tx.plot.create({ data: { ...data, ventureId: venture.id } });
          created++;
        }
      }
      await tx.venture.update({ where: { id: venture.id }, data: { updatedBy: admin.email } });
    },
    { timeout: 60_000 },
  );

  revalidateVentures(venture.slug);
  return NextResponse.json({ ok: true, message: `Imported ${rows.length} plots (${created} new, ${updated} updated).` });
}
