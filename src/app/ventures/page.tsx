import type { Metadata } from "next";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import VenturesSection from "@/components/ventures/VenturesSection";
import { publicVentures } from "@/data/ventures";

export const metadata: Metadata = {
  title: "Our Ventures",
  description: "Residential open-plot ventures in Renigunta, R. Mallavaram, Srikalahasti and around Tirupati, with actual layout plans.",
  alternates: { canonical: "/ventures" },
};

export default function VenturesPage() {
  return (
    <>
      <PageHero eyebrow="Our Ventures" title="Plots in locations that matter" crumbs={[{ label: "Home", href: "/" }, { label: "Our Ventures" }]}>
        Every layout shown is the actual project layout — open any venture to zoom in on plot numbers and roads.
      </PageHero>
      <VenturesSection ventures={publicVentures()} />
      <CtaBand />
    </>
  );
}
