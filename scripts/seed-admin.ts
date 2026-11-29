/**
 * `npm run seed:admin` — creates the admin user from ADMIN_EMAIL / ADMIN_PASSWORD in .env.
 * If that email already exists, its password is reset to ADMIN_PASSWORD.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? "";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Set a valid ADMIN_EMAIL in .env");
  process.exit(1);
}
if (password.length < 10) {
  console.error("Set ADMIN_PASSWORD in .env (at least 10 characters)");
  process.exit(1);
}

const prisma = new PrismaClient();

(async () => {
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await prisma.admin.findUnique({ where: { email } });
  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash, name: "Administrator" },
  });
  console.log(existing ? `Password reset for ${email}` : `Admin created: ${email}`);
  console.log("Log in at /admin/login. You can now remove ADMIN_PASSWORD from .env if you like.");
})()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
