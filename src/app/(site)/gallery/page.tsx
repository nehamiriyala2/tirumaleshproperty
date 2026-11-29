import type { Metadata } from "next";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import Gallery from "@/components/home/Gallery";
import { galleryItems } from "@/data/ventures";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Site photographs, layout plans, brochures and approved-layout documents of our ventures.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHero eyebrow="Gallery" title="See the real projects" crumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}>
        Site photographs, layout plans, brochures and approval documents, exactly as supplied. Tap any image to zoom.
      </PageHero>
      <Gallery items={galleryItems} heading={false} />
      <CtaBand />
    </>
  );
}
