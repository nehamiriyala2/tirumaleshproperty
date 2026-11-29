import type { ReactNode } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import BrandPanel, { type Brand } from "./BrandPanel";

/**
 * Split-screen frame for admin auth pages (sign in, and later forgot/reset password).
 * Desktop: navy brand panel (55%) + ivory form column (45%). Mobile: navy band + overlapping card.
 */
export default function AuthShell({ brand, children }: { brand: Brand; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-ivory font-sans text-ink lg:grid lg:grid-cols-[55fr_45fr]">
      <BrandPanel brand={brand} />
      <main className="flex flex-col items-center px-4 pb-10 lg:min-h-dvh lg:justify-center lg:px-10 lg:py-12">
        <div className="auth-card-in -mt-14 w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-[0_24px_60px_-20px_rgb(6_22_58_/_0.35)] ring-1 ring-black/5 sm:p-8 lg:mt-0">
          {children}
        </div>
        <Link
          href="/"
          className="mt-6 rounded text-sm font-semibold text-navy-800 underline-offset-4 hover:text-navy-950 hover:underline"
        >
          ← Back to website
        </Link>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <Lock className="size-3.5" aria-hidden /> Secure admin access. Authorized personnel only.
        </p>
      </main>
    </div>
  );
}
