"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/auth/server";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth/session";
import { clearRateLimit, rateLimit } from "@/lib/rate-limit";
import { fieldErrors, loginSchema } from "@/lib/validation";

export type LoginState = { error?: string; fieldErrors?: Record<string, string>; email?: string } | undefined;

// Compared against when the email does not exist, so response time does not reveal valid emails.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password-placeholder", 12);

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const raw = { email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? "") };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), email: raw.email };
  const { email, password } = parsed.data;

  const ip = await clientIp();
  // 5 attempts per email+IP and 20 per IP, per 15 minutes.
  const [byUser, byIp] = await Promise.all([
    rateLimit("login", `${ip}|${email}`, 5, 15 * 60),
    rateLimit("login-ip", ip, 20, 15 * 60),
  ]);
  if (!byUser.ok || !byIp.ok) {
    const mins = Math.ceil(Math.max(byUser.retryAfter, byIp.retryAfter) / 60);
    return { error: `Too many attempts. Please wait ${mins} minute${mins === 1 ? "" : "s"} and try again.`, email };
  }

  const admin = await prisma.admin.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !valid) return { error: "Incorrect email or password.", email };

  await clearRateLimit("login", `${ip}|${email}`);
  await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  (await cookies()).set(SESSION_COOKIE, await signSession(admin), sessionCookieOptions);

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
