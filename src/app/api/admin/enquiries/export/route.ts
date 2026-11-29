import { NextResponse } from "next/server";
import type { EnquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getAdminForApi } from "@/lib/auth/server";
import { csvResponse, toCsv } from "@/lib/csv";
import { ENQUIRY_STATUSES } from "@/lib/format";

export const dynamic = "force-dynamic";

/** GET /api/admin/enquiries/export[?status=NEW] — enquiries as CSV. */
export async function GET(req: Request) {
  if (!(await getAdminForApi(req))) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const status = new URL(req.url).searchParams.get("status");
  const where = (ENQUIRY_STATUSES as readonly string[]).includes(status ?? "") ? { status: status as EnquiryStatus } : {};
  const rows = await prisma.enquiry.findMany({ where, orderBy: { createdAt: "desc" } });
  const date = new Date().toISOString().slice(0, 10);
  return csvResponse(
    `enquiries-${date}.csv`,
    toCsv([
      ["id", "received_at", "name", "phone", "venture", "plot", "visit_date", "message", "source", "type", "status", "notes", "page", "updated_by"],
      ...rows.map((e) => [
        e.id,
        e.createdAt.toISOString(),
        e.name,
        e.phone,
        e.ventureName,
        e.plotInterested,
        e.visitDate ? e.visitDate.toISOString().slice(0, 10) : "",
        e.message,
        e.source,
        e.kind,
        e.status,
        e.notes,
        e.sourcePath,
        e.updatedBy,
      ]),
    ]),
  );
}
