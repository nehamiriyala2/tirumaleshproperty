"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/auth/session";

// Sign-in is handled by POST /api/auth/login (same-origin check, rate limit with Retry-After,
// honeypot, constant-time comparison, "keep me signed in").

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
