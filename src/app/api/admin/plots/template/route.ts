import { NextResponse } from "next/server";
import { getAdminForApi } from "@/lib/auth/server";
import { csvResponse, toCsv } from "@/lib/csv";
import { PLOT_CSV_COLUMNS } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** CSV template for bulk plot import. */
export async function GET(req: Request) {
  if (!(await getAdminForApi(req))) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  return csvResponse(
    "plots-template.csv",
    toCsv([
      [...PLOT_CSV_COLUMNS],
      ["1", "Phase 1", "200", "1800", "East", "30 x 60 ft", "", "", "AVAILABLE", "no", ""],
      ["2", "Phase 1", "166.67", "1500", "West", "30 x 50 ft", "₹65,000 per ankanam", "", "BOOKED", "yes", "Corner plot"],
      ["3A", "Phase 2", "", "", "North", "", "", "", "SOLD", "", ""],
    ]),
  );
}
