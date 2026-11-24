import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

const tiles = [
  {
    href: "/locations",
    title: "Locations",
    text: "See where each venture is and how it connects to highways and landmarks.",
    img: { src: "/images/science-city-location-map.webp", alt: "Location map of ventures near Tirupati" },
    contain: true,
  },
  {
    href: "/gallery",
    title: "Gallery",
    text: "Site photographs, layout plans, brochures and approval documents.",
    img: { src: "/images/ecity-park-gazebo.webp", alt: "Park and gazebo at a venture site" },
    contain: false,
  },
  {
    href: "/contact",
    title: "Contact Us",
    text: "Ask for pricing and availability, or book a site visit with our team.",
    img: { src: "/images/ecity-entrance.webp", alt: "Venture entrance arch and gate" },
    contain: false,
  },
];

export default function ExploreTiles() {
  return (
    <section className="bg-ivory py-20 sm:py-24">
      <div className="container-x">
        <SectionHeading eyebrow="Explore" title={<>Everything you need, <span className="text-gold-600">one page at a time</span></>} />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {tiles.map((t, i) => (
            <Reveal key={t.href} delay={i * 90}>
              <Link
                href={t.href}
                className="group block h-full overflow-hidden rounded-[1.75rem] bg-white shadow-card ring-1 ring-sand-200 transition duration-500 hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="frame-classic relative block aspect-[4/3] overflow-hidden rounded-t-[1.75rem] bg-[#f4f2ec]">
                  <Image
                    src={t.img.src}
                    alt={t.img.alt}
                    fill
                    sizes="(min-width:768px) 33vw, 100vw"
                    className={`transition duration-700 group-hover:scale-105 ${t.contain ? "object-contain p-3" : "object-cover"}`}
                  />
                </span>
                <span className="block p-6 text-center">
                  <span className="block font-display text-2xl font-semibold text-navy-950">{t.title}</span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-muted">{t.text}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-[0.12em] text-gold-600">
                    Visit page <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
