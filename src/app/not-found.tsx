import Link from "next/link";

/** Fallback for URLs outside the public site and admin (no site chrome here). */
export default function NotFound() {
  return (
    <section className="bg-blueprint flex min-h-screen items-center bg-navy-950 py-24 text-white">
      <div className="container-x text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">This page could not be found</h1>
        <p className="mt-4 text-navy-100/80">The page may have moved. Explore our ventures instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/ventures" className="btn-gold px-6 py-3.5">
            Our Ventures
          </Link>
          <Link href="/" className="btn-outline-light px-6 py-3.5">
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
