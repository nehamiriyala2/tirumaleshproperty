import type { Venture } from "@/data/ventures";

/** Link to an exact, verified site pin — or null when none is set. */
export function mapsPinUrl(pin: Venture["pin"]): string | null {
  if (!pin) return null;
  if ("url" in pin) return pin.url;
  return `https://www.google.com/maps/search/?api=1&query=${pin.lat},${pin.lng}`;
}

/** Key-less Google Maps embed for an area-level search. */
export function mapsEmbedUrl(query: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=12&output=embed`;
}

export function mapsDirectionsUrl(destination: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
