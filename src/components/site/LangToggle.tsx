"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { setLang } from "@/actions/lang";
import { useT } from "@/lib/i18n/client";

/** English / తెలుగు switch for static labels. */
export default function LangToggle({ className = "" }: { className?: string }) {
  const { lang, t } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = lang === "te" ? "en" : "te";
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await setLang(next);
          router.refresh();
        })
      }
      aria-label={`${t("lang.label")}: ${t("lang.switch")}`}
      lang={next === "te" ? "te" : "en"}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition disabled:opacity-60 ${className}`}
    >
      <Languages className="size-4" aria-hidden />
      {t("lang.switch")}
    </button>
  );
}
