import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/auth/server";
import { rateLimit } from "@/lib/rate-limit";
import { enquirySchema, fieldErrors } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public enquiry form → `enquiries` table. Validated with zod, honeypot + rate limited. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    // Bots that fill the honeypot get a quiet "success" so they don't retry.
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return NextResponse.json({ ok: true });
    return NextResponse.json(
      { ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const ip = await clientIp();
  const limit = await rateLimit("enquiry", ip, 5, 10 * 60);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many enquiries from this connection. Please call or WhatsApp us instead." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const e = parsed.data;
  const venture = e.ventureSlug
    ? await prisma.venture.findFirst({ where: { slug: e.ventureSlug, status: "PUBLISHED" }, select: { id: true, name: true } })
    : null;

  try {
    await prisma.enquiry.create({
      data: {
        name: e.name,
        phone: e.phone,
        ventureId: venture?.id ?? null,
        ventureName: venture?.name ?? null,
        plotInterested: e.plot || null,
        message: e.message || null,
        kind: e.kind,
        source: e.source,
        visitDate: e.visitDate ? new Date(`${e.visitDate}T00:00:00Z`) : null,
        sourcePath: e.sourcePath || null,
      },
    });
  } catch (err) {
    console.error("Could not save enquiry", err);
    return NextResponse.json({ ok: false, error: "We could not save your enquiry. Please call or WhatsApp us." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
