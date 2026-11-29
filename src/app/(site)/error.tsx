"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { useT } from "@/lib/i18n/client";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useT();
  useEffect(() => console.error(error), [error]);
  return (
    <section className="flex min-h-[60vh] items-center bg-ivory py-20">
      <div className="container-x max-w-xl text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-gold-300/30 text-bronze">
          <TriangleAlert className="size-8" aria-hidden />
        </span>
        <h1 className="mt-6 text-3xl font-semibold text-navy-950">{t("common.error")}</h1>
        <p className="mt-3 text-muted">{t("common.errorText")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-navy px-6 py-3">
            <RotateCcw className="size-4" aria-hidden /> {t("common.retry")}
          </button>
          <Link href="/" className="btn-outline px-6 py-3">
            {t("cta.home")}
          </Link>
        </div>
      </div>
    </section>
  );
}
