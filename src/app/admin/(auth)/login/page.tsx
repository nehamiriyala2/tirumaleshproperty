import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import type { Brand } from "@/components/auth/BrandPanel";
import { getAdmin } from "@/lib/auth/server";
import { safeAdminPath } from "@/lib/auth/safe-next";
import { getSettings } from "@/lib/queries";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: { absolute: "Admin Sign In | Tirumalesh Developers" },
  robots: { index: false, follow: false, nocache: true },
};

const FALLBACK: Brand = { name: "Tirumalesh Developers", logo: { src: "/images/logo.png", width: 1204, height: 751 } };

async function loadBrand(): Promise<Brand> {
  try {
    const s = await getSettings();
    return { name: s.companyName || FALLBACK.name, logo: s.logo ?? FALLBACK.logo };
  } catch {
    return FALLBACK; // the sign-in page must render even if settings can't be read
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const target = safeAdminPath(next);
  // Middleware also does this; checked here too so the page never shows to a signed-in admin.
  if (await getAdmin().catch(() => null)) redirect(target);

  return (
    <AuthShell brand={await loadBrand()}>
      <LoginForm next={target} />
    </AuthShell>
  );
}
