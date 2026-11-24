import Hero from "@/components/home/Hero";
import About from "@/components/home/About";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import ExploreTiles from "@/components/home/ExploreTiles";
import VenturesSection from "@/components/ventures/VenturesSection";
import CtaBand from "@/components/classic/CtaBand";
import { publicVentures } from "@/data/ventures";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About teaser />
      <VenturesSection ventures={publicVentures()} preview />
      <WhyChooseUs />
      <ExploreTiles />
      <CtaBand />
    </>
  );
}
