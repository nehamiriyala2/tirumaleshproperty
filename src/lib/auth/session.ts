/**
 * Signed admin session (JWT, HS256, via `jose`). Edge-safe: used by middleware and server code.
 */
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "td_admin_session";
/** Default session lifetime in seconds (8 hours); the cookie itself ends with the browser session. */
export const SESSION_TTL = 60 * 60 * 8;
/** "Keep me signed in" lifetime (30 days). */
export const SESSION_TTL_REMEMBER = 60 * 60 * 24 * 30;
const ISSUER = "tirumalesh-admin";

export type Session = { adminId: number; email: string };

function secretKey(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET is missing or shorter than 32 characters.");
  return new TextEncoder().encode(s);
}

export async function signSession(admin: { id: number; email: string }, ttlSeconds = SESSION_TTL): Promise<string> {
  return new SignJWT({ email: admin.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(admin.id))
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined | null): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: ISSUER, algorithms: ["HS256"] });
    const adminId = Number(payload.sub);
    if (!Number.isInteger(adminId) || typeof payload.email !== "string") return null;
    return { adminId, email: payload.email };
  } catch {
    return null;
  }
}

/**
 * Cookie flags: httpOnly, Secure in production, SameSite=Lax, path=/.
 * remember=false → browser-session cookie (no maxAge) holding an 8-hour token;
 * remember=true → persistent 30-day cookie holding a 30-day token.
 */
export function sessionCookieOptions(remember = false) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    ...(remember ? { maxAge: SESSION_TTL_REMEMBER } : {}),
  };
}
