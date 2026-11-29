import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <section className="flex min-h-[60vh] items-center bg-navy-950 py-24 text-white">
      <div className="container-x text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{t("notFound.title")}</h1>
        <p className="mt-4 text-navy-100/80">{t("notFound.text")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/ventures" className="btn-gold px-6 py-3.5">
            {t("nav.ventures")}
          </Link>
          <Link href="/" className="btn-outline-light px-6 py-3.5">
            {t("cta.home")}
          </Link>
        </div>
      </div>
    </section>
  );
}
