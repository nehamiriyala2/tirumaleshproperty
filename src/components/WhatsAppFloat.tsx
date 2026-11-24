import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./BrandIcons";

/** Floating WhatsApp button. Falls back to the enquiry form until a number is set in src/data/site.ts. */
export default function WhatsAppFloat() {
  const href = whatsappLink();
  const external = !!href;
  return (
    <a
      href={href ?? "/contact"}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={external ? "Chat with us on WhatsApp" : "Send us an enquiry"}
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3 sm:bottom-7 sm:right-7"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-950 opacity-0 shadow-card transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Chat with us
      </span>
      <span className="animate-pulse-ring flex size-14 items-center justify-center rounded-full bg-[#1faa55] text-white shadow-lift transition group-hover:scale-105">
        <WhatsAppIcon className="size-7" />
      </span>
    </a>
  );
}
