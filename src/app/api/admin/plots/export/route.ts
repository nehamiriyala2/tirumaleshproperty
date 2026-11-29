import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminForApi } from "@/lib/auth/server";
import { csvResponse, toCsv } from "@/lib/csv";
import { PLOT_CSV_COLUMNS } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** GET /api/admin/plots/export?ventureId=1 — the venture's plots in the import format. */
export async function GET(req: Request) {
  if (!(await getAdminForApi(req))) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const ventureId = Number(new URL(req.url).searchParams.get("ventureId"));
  const v = Number.isInteger(ventureId)
    ? await prisma.venture.findUnique({ where: { id: ventureId }, include: { plots: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }], include: { phase: { select: { name: true } } } } } })
    : null;
  if (!v) return NextResponse.json({ ok: false, error: "Venture not found" }, { status: 404 });
  const s = (d: unknown) => (d == null ? "" : String(d));
  return csvResponse(
    `plots-${v.slug}.csv`,
    toCsv([
      [...PLOT_CSV_COLUMNS],
      ...v.plots.map((p) => [
        p.plotNumber,
        p.phase?.name ?? "",
        s(p.sizeSqYd),
        s(p.sizeSqFt),
        p.facing,
        p.dimensions,
        p.priceText,
        s(p.priceValue),
        p.status,
        p.isCorner ? "yes" : "no",
        p.notes,
      ]),
    ]),
  );
}
