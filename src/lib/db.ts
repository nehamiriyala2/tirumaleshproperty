import "server-only";
import { PrismaClient } from "@prisma/client";

/**
 * One PrismaClient per server process. Re-using it across hot reloads (dev) and warm
 * serverless invocations avoids exhausting MySQL connections.
 * The connection string comes only from DATABASE_URL.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });

globalForPrisma.prisma = prisma;
