"use server";

import { cookies } from "next/headers";
import { LANG_COOKIE, type Lang } from "@/lib/i18n/dictionary";

/** Public language toggle (English / తెలుగు) for static labels. */
export async function setLang(lang: Lang) {
  (await cookies()).set(LANG_COOKIE, lang === "te" ? "te" : "en", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
