import type { ReactNode } from "react";

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <section className="bg-blueprint bg-navy-950 py-16 text-white sm:py-20">
        <div className="container-x">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-navy-100/60">Last updated: {updated}</p>
        </div>
      </section>
      <article className="container-x max-w-3xl py-16 text-[17px] leading-relaxed text-muted [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy-950 [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-6">
        {children}
      </article>
    </>
  );
}
