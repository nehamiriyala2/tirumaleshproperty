import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { safeAdminPath } from "@/lib/auth/safe-next";
import { SESSION_COOKIE, SESSION_TTL, SESSION_TTL_REMEMBER, sessionCookieOptions, signSession } from "@/lib/auth/session";
import { clearRateLimit, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GENERIC = "Invalid email or password.";
const TOO_MANY = "Too many attempts. Try again in a few minutes.";

// Compared against when the email is unknown (or the honeypot is filled), so every failed
// attempt costs one bcrypt comparison and response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password-placeholder", 12);

function noStore(res: NextResponse) {
  res.headers.set("Cache-Control", "no-store");
  return res;
}

/** CSRF: only accept same-origin browser requests. */
function sameOrigin(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * POST /api/auth/login  { email, password, remember, next, company(honeypot) }
 * → 200 { ok, redirect } and sets the session cookie
 * → 400/401 { ok:false, error } · 429 with Retry-After · 403 for cross-site requests
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return noStore(NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 }));

  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return noStore(NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, { status: 400 }));
  }
  const { email, password, remember, next, company } = parsed.data;

  // 5 attempts per IP + email and 20 per IP, per 15 minutes. A successful login clears the per-email counter,
  // so in practice only failed attempts accumulate.
  const ip = clientIp(req);
  const [byUser, byIp] = await Promise.all([
    rateLimit("login", `${ip}|${email}`, 5, 15 * 60),
    rateLimit("login-ip", ip, 20, 15 * 60),
  ]);
  if (!byUser.ok || !byIp.ok) {
    const retryAfter = Math.max(byUser.retryAfter, byIp.retryAfter);
    return noStore(
      NextResponse.json({ ok: false, error: TOO_MANY, retryAfter }, { status: 429, headers: { "Retry-After": String(retryAfter) } }),
    );
  }

  const admin = company ? null : await prisma.admin.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !valid || company) {
    return noStore(NextResponse.json({ ok: false, error: GENERIC }, { status: 401 }));
  }

  await clearRateLimit("login", `${ip}|${email}`);
  await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });

  const token = await signSession(admin, remember ? SESSION_TTL_REMEMBER : SESSION_TTL);
  const res = NextResponse.json({ ok: true, redirect: safeAdminPath(next) });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(remember));
  return noStore(res);
}
