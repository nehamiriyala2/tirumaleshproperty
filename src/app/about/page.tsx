import type { Metadata } from "next";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import About from "@/components/home/About";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `About ${site.name} — residential open plots in well-connected locations around Tirupati.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Us" title={`About ${site.name}`} crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}>
        Residential open plots in the fast-growing Tirupati region, offered with clear information and honest guidance.
      </PageHero>
      <About />
      <WhyChooseUs />
      <CtaBand />
    </>
  );
}
