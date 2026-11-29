import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

/**
 * Fixed-window rate limiter stored in MySQL (`rate_limits`), so it works across
 * serverless instances. Keys are hashed — no raw IPs or emails are stored.
 */
export async function rateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; retryAfter: number }> {
  const key = `${scope}:${createHash("sha256").update(identifier).digest("hex").slice(0, 40)}`;
  const now = new Date();

  if (Math.random() < 0.02) {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: now } } }).catch(() => {});
  }

  return prisma.$transaction(async (tx) => {
    const row = await tx.rateLimit.findUnique({ where: { key } });
    if (!row || row.resetAt <= now) {
      const resetAt = new Date(now.getTime() + windowSeconds * 1000);
      await tx.rateLimit.upsert({ where: { key }, create: { key, count: 1, resetAt }, update: { count: 1, resetAt } });
      return { ok: true, retryAfter: 0 };
    }
    if (row.count >= limit) {
      return { ok: false, retryAfter: Math.max(1, Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000)) };
    }
    await tx.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
    return { ok: true, retryAfter: 0 };
  });
}

export async function clearRateLimit(scope: string, identifier: string) {
  const key = `${scope}:${createHash("sha256").update(identifier).digest("hex").slice(0, 40)}`;
  await prisma.rateLimit.deleteMany({ where: { key } });
}
