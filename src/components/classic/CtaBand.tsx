import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../BrandIcons";
import Reveal from "../Reveal";
import Ornament from "./Ornament";

/** Classic call-to-action band, placed at the end of inner pages. */
export default function CtaBand({
  title = "Ready to see your plot?",
  text = "Tell us what you are looking for and our team will share availability, pricing and a convenient time for a site visit.",
}: {
  title?: string;
  text?: string;
}) {
  const wa = whatsappLink();
  return (
    <section className="bg-ivory py-20">
      <div className="container-x">
        <Reveal className="frame-classic relative overflow-hidden rounded-[2rem] bg-sand-100 px-6 py-14 text-center ring-1 ring-sand-300 sm:px-12">
          <p className="eyebrow justify-center">Enquire Today</p>
          <h2 className="mt-4 text-3xl font-semibold text-navy-950 sm:text-4xl">{title}</h2>
          <Ornament className="mx-auto mt-5 max-w-xs" />
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">{text}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-navy px-7 py-3.5">
              Send an Enquiry <ArrowRight className="size-4" />
            </Link>
            <a
              href={wa ?? "/contact"}
              {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn-whatsapp px-7 py-3.5"
            >
              <WhatsAppIcon className="size-4" /> WhatsApp Us
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
