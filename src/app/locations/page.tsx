import type { Metadata } from "next";
import PageHero from "@/components/classic/PageHero";
import CtaBand from "@/components/classic/CtaBand";
import Locations from "@/components/home/Locations";
import { publicVentures } from "@/data/ventures";

export const metadata: Metadata = {
  title: "Locations & Connectivity",
  description: "Where our ventures are: Renigunta, the airport area, R. Mallavaram, the IIT Tirupati corridor and Srikalahasti.",
  alternates: { canonical: "/locations" },
};

export default function LocationsPage() {
  return (
    <>
      <PageHero eyebrow="Locations & Connectivity" title="Around Tirupati, well connected" crumbs={[{ label: "Home", href: "/" }, { label: "Locations" }]}>
        Maps show the general area of each venture. Exact site pins are shared when you book a site visit.
      </PageHero>
      <Locations ventures={publicVentures()} heading={false} />
      <CtaBand title="Want to visit a site?" text="Tell us which venture you'd like to see and we'll share the exact location and arrange a visit." />
    </>
  );
}
