import { site } from "@/data/site";

/** WhatsApp click-to-chat link, or null when no number is configured. */
export function whatsappLink(message?: string): string | null {
  const number = site.contact.whatsapp.replace(/\D/g, "");
  if (!number) return null;
  const text = message ?? `Hello ${site.name}, I would like to know more about your plots.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function ventureWhatsappMessage(ventureName: string, plot?: string) {
  return `Hello ${site.name}, I am interested in ${ventureName}${
    plot ? ` (plot ${plot})` : ""
  }. Please share details and availability.`;
}

export function telLink(): string | null {
  const n = site.contact.phone.replace(/[^\d+]/g, "");
  return n ? `tel:${n}` : null;
}
