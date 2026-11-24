import type { Metadata } from "next";
import PageHero from "@/components/classic/PageHero";
import EnquirySection from "@/components/enquiry/EnquirySection";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Enquire with ${site.name} about plot availability, pricing and site visits.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact Us" title="Let's find your plot" crumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}>
        Send an enquiry, request a callback or message us on WhatsApp — our team will get back to you.
      </PageHero>
      <EnquirySection />
    </>
  );
}
