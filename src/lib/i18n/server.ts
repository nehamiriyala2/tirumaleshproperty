import "server-only";
import { cookies } from "next/headers";
import { LANG_COOKIE, translator, type Lang } from "./dictionary";

export async function getLang(): Promise<Lang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "te" ? "te" : "en";
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: translator(lang) };
}
