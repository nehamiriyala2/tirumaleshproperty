/** Plain, serialisable shapes passed from the server to public pages and client components. */
import type {
  DocumentTypeKey,
  GalleryTypeKey,
  ImageTypeKey,
  PlotStatusKey,
  PriceUnitKey,
  SaleStatusKey,
} from "./format";

export type ImageDTO = {
  id: number;
  type: ImageTypeKey;
  /** Original, full resolution — used in the lightbox and layout zoom. */
  src: string;
  /** Best display variant (large WebP when available, otherwise the original). */
  display: string;
  thumb: string;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
};

export type SettingsDTO = {
  companyName: string;
  tagline: string | null;
  phone: string | null;
  whatsapp: string | null;
  whatsappMessage: string;
  email: string | null;
  address: string | null;
  officeHours: string | null;
  social: { facebook: string | null; instagram: string | null; youtube: string | null };
  heroTitle: string;
  heroSubtitle: string | null;
  heroImage: { src: string; width: number; height: number } | null;
  logo: { src: string; width: number; height: number };
  stats: { ventures: number | null; locations: number | null; tuda: number | null; happyBuyers: number | null };
  aboutText: string | null;
  /** Plot status colours (hex) from Site Settings. */
  statusColors: Record<PlotStatusKey, string>;
};

export type PlotCounts = Record<PlotStatusKey, number> & { total: number };

export type VentureCardDTO = {
  id: number;
  slug: string;
  name: string;
  location: string | null;
  shortDescription: string | null;
  priceText: string | null;
  saleStatus: SaleStatusKey;
  isTuda: boolean;
  approvalNumber: string | null;
  cover: ImageDTO | null;
  plotCounts: PlotCounts;
  totalPlots: number | null;
  displayOrder: number;
};

export type PlotDTO = {
  id: number;
  plotNumber: string;
  sizeSqYd: number | null;
  sizeSqFt: number | null;
  facing: string | null;
  dimensions: string | null;
  priceText: string | null;
  priceValue: number | null;
  status: PlotStatusKey;
  isCorner: boolean;
  phaseId: number | null;
};

/** Hotspot coordinates are percentages (0–100) of the layout image width/height. */
export type HotspotCoords = { x: number; y: number; w: number; h: number } | { points: [number, number][] };

export type HotspotDTO = {
  id: number;
  plotId: number;
  shape: "RECT" | "POLYGON";
  coords: HotspotCoords;
};

export type PhaseDTO = {
  id: number;
  name: string;
  /** Layout image: `src` is the full-resolution original, `display` the large variant. */
  image: { src: string; display: string; width: number; height: number } | null;
  hotspots: HotspotDTO[];
};

export type VentureStatDTO = { label: string; value: string };
export type WhyCardDTO = { title: string; text: string | null; icon: string };
export type NearbyDTO = { label: string; distanceText: string | null };
export type BrochureDTO = { url: string; mime: string | null; preview: string | null; isPdf: boolean };

export type DocumentDTO = {
  id: number;
  title: string;
  type: DocumentTypeKey;
  url: string;
  bytes: number | null;
};

export type AmenityDTO = { id: number; key: string; name: string; nameTe: string | null };

export type VentureDetailDTO = VentureCardDTO & {
  address: string | null;
  longDescription: string | null;
  priceValue: number | null;
  priceUnit: PriceUnitKey | null;
  plotSizeRange: string | null;
  approvalType: string | null;
  developerName: string | null;
  marketedBy: string | null;
  mapLink: string | null;
  latitude: number | null;
  longitude: number | null;
  highlights: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  images: ImageDTO[];
  amenities: AmenityDTO[];
  plots: PlotDTO[];
  documents: DocumentDTO[];
  updatedAt: string;
  /* Microsite sections */
  mapEmbedUrl: string | null;
  locationText: string | null;
  brochure: BrochureDTO | null;
  stats: VentureStatDTO[];
  whyCards: WhyCardDTO[];
  nearby: NearbyDTO[];
  /** Ordered phases/blocks; plots link to them by phaseId. */
  phases: PhaseDTO[];
};

export type LocationDTO = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  distance: string | null;
  mapQuery: string | null;
  image: { src: string; width: number; height: number } | null;
};

export type GalleryDTO = {
  key: string;
  type: GalleryTypeKey;
  ventureSlug: string | null;
  ventureName: string | null;
  image: ImageDTO;
};
