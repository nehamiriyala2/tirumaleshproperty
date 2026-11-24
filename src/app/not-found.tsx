import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center bg-navy-950 py-24 text-white">
      <div className="container-x text-center">
        <p className="eyebrow justify-center">404</p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">This page could not be found</h1>
        <p className="mt-4 text-navy-100/70">The page may have moved. Explore our ventures instead.</p>
        <Link href="/ventures" className="btn-gold mt-8 px-6 py-3.5">Our Ventures</Link>
      </div>
    </section>
  );
}
