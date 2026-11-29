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
};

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
