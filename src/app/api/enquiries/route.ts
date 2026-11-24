import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "crypto";
import { enquirySchema } from "@/lib/enquiry-schema";
import { listEnquiries, saveEnquiry } from "@/lib/enquiry-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Simple per-IP rate limit: 5 submissions / 10 minutes per server instance. */
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

function clientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    // Honeypot filled → pretend success so bots learn nothing.
    if (fieldErrors.website) return NextResponse.json({ ok: true });
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, { status: 422 });
  }

  const ip = clientIp(req);
  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please try again in a few minutes or reach us on WhatsApp." },
      { status: 429 },
    );
  }

  try {
    const saved = await saveEnquiry(parsed.data, { ip, userAgent: req.headers.get("user-agent") ?? undefined });
    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (e) {
    console.error("Failed to save enquiry", e);
    return NextResponse.json({ ok: false, error: "We could not save your enquiry. Please try again." }, { status: 500 });
  }
}

/** Admin read access: Authorization: Bearer <ADMIN_TOKEN> */
export async function GET(req: NextRequest) {
  const token = process.env.ADMIN_TOKEN;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const ok =
    !!token && token.length >= 16 && given.length === token.length && timingSafeEqual(Buffer.from(given), Buffer.from(token));
  if (!ok) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, enquiries: await listEnquiries() });
}
