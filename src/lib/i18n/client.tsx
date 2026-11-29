"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { translator, type Lang, type Translator } from "./dictionary";

const Ctx = createContext<{ lang: Lang; t: Translator }>({ lang: "en", t: translator("en") });

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo(() => ({ lang, t: translator(lang) }), [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
