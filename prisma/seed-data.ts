/**
 * Seed data — the single source for BOTH `npm run db:seed` (Prisma) and the
 * phpMyAdmin import file `database/tirumalesh_property.sql` (`npm run db:sql`).
 *
 * After the first import, all content is managed in the admin panel (/admin).
 * Re-running the Prisma seed only inserts rows that are missing; it never overwrites admin edits.
 */

export type SeedImage = {
  type: "COVER" | "GALLERY" | "LAYOUT" | "BROCHURE" | "SITE_PHOTO";
  url: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type SeedPlot = {
  plotNumber: string;
  status: "AVAILABLE" | "BOOKED" | "SOLD" | "HOLD";
  facing?: string;
  dimensions?: string;
  notes?: string;
};

export type SeedVenture = {
  name: string;
  slug: string;
  location?: string;
  address?: string;
  shortDescription?: string;
  longDescription?: string;
  priceText?: string;
  priceValue?: number;
  priceUnit?: "PER_ANKANAM" | "PER_SQ_YD" | "PER_SQ_FT" | "TOTAL";
  plotSizeRange?: string;
  approvalType?: string;
  approvalNumber?: string;
  totalPlots?: number;
  developerName?: string;
  marketedBy?: string;
  mapLink?: string;
  highlights?: string[];
  seoTitle?: string;
  seoDescription?: string;
  status: "DRAFT" | "PUBLISHED";
  saleStatus: "AVAILABLE" | "ENQUIRE" | "UPCOMING" | "SOLD_OUT";
  displayOrder: number;
  amenities?: string[];
  images?: SeedImage[];
  plots?: SeedPlot[];
  /** "About project" stat tiles. */
  stats?: { label: string; value: string }[];
  /** Brochure file under /public (image or PDF) offered behind the lead form. */
  brochure?: string;
  /** Short "why this neighbourhood" text; defaults to empty. */
  locationText?: string;
  /** Near-by list; when omitted it is derived from `highlights`. */
  nearby?: { label: string; distanceText?: string }[];
};

/** Default "Why invest" cards seeded for every venture (editable per venture in the admin). */
export const defaultWhyCards = [
  { title: "Prime Connectivity", icon: "route", text: "Well connected to highways, Tirupati and the region's key landmarks, so daily travel stays easy." },
  { title: "Green & Peaceful Living", icon: "trees", text: "Planned layouts with wide roads, parks and avenue plantation for a calm, healthy neighbourhood." },
  { title: "Excellent Investment Value", icon: "trending-up", text: "Land in a fast-growing corridor around Tirupati — a sound long-term investment for your family." },
];

/** Splits "15 min drive to IIT Tirupati" / "International Airport (10 km)" into label + distance. */
export function nearbyFromHighlights(highlights: string[] = []): { label: string; distanceText?: string }[] {
  const unit = String.raw`\d+(?:\.\d+)?\s*(?:mins?|minutes?|kms?)`;
  const lead = new RegExp(String.raw`^(?:approx\.?\s*)?(${unit})\s*(?:drive\s*)?(?:to|from|in)\s+(?:the\s+)?(.+?)\.?$`, "i");
  const paren = new RegExp(String.raw`^(.*?)\s*\((${unit})(?:,[^)]*)?\)\s*(.*)$`, "i");
  return highlights.map((h) => {
    let m = h.match(lead);
    if (m) return { label: m[2].trim(), distanceText: m[1].trim() };
    m = h.match(paren);
    if (m) return { label: [m[1], m[3]].filter(Boolean).join(" ").trim(), distanceText: m[2].trim() };
    return { label: h };
  });
}

/** One layout phase per venture, using its first layout image (hotspots are drawn in the admin). */
export function defaultPhase(v: SeedVenture): { name: string; image: SeedImage } | null {
  const layout = v.images?.find((i) => i.type === "LAYOUT");
  return layout ? { name: "Layout plan", image: layout } : null;
}

export const amenities: { key: string; name: string; nameTe: string }[] = [
  { key: "avenue_plantation", name: "Avenue plantation", nameTe: "రోడ్ల వెంట మొక్కల పెంపకం" },
  { key: "rain_water_harvesting", name: "Rain water harvesting", nameTe: "వర్షపు నీటి సంరక్షణ" },
  { key: "internal_roads", name: "40 & 100 ft internal roads", nameTe: "40 & 100 అడుగుల అంతర్గత రోడ్లు" },
  { key: "saucer_drains", name: "Saucer drains", nameTe: "సాసర్ డ్రైన్లు" },
  { key: "cctv", name: "CCTV surveillance", nameTe: "సీసీటీవీ నిఘా" },
  { key: "underground_drainage", name: "Underground drainage", nameTe: "భూగర్భ డ్రైనేజీ" },
  { key: "childrens_play_area", name: "Children's play area", nameTe: "పిల్లల ఆట స్థలం" },
  { key: "entrance_arch", name: "Grand entrance arch & compound wall", nameTe: "ప్రధాన ద్వారం & ప్రహరీ గోడ" },
  { key: "water_connection", name: "Water connection for each plot", nameTe: "ప్రతి ప్లాట్‌కు నీటి కనెక్షన్" },
  { key: "street_lights", name: "Electricity & street lights", nameTe: "విద్యుత్ & వీధి దీపాలు" },
  { key: "sewerage", name: "Sewerage system", nameTe: "మురుగునీటి వ్యవస్థ" },
  { key: "landscape", name: "Landscaped parks", nameTe: "ల్యాండ్‌స్కేప్ పార్కులు" },
  { key: "vastu", name: "100% Vastu", nameTe: "100% వాస్తు" },
  { key: "club_house", name: "Club house & function hall", nameTe: "క్లబ్ హౌస్ & ఫంక్షన్ హాల్" },
  { key: "security", name: "24×7 security", nameTe: "24×7 భద్రత" },
  { key: "swimming_pool", name: "Swimming pool", nameTe: "స్విమ్మింగ్ పూల్" },
  { key: "easy_access", name: "Easy access to bus, rail & airport", nameTe: "బస్, రైలు, విమానాశ్రయానికి సులభ రవాణా" },
];

const img = (
  type: SeedImage["type"],
  file: string,
  width: number,
  height: number,
  alt: string,
  caption?: string,
): SeedImage => ({ type, url: `/images/${file}`, width, height, alt, caption });

export const ventures: SeedVenture[] = [
  /* 1 ------------------------------------------------------------------ */
  {
    name: "Sri Sai Satya Puram",
    slug: "sri-sai-satya-puram",
    location: "Renigunta",
    address: "Near Renigunta, Tirupati District, Andhra Pradesh",
    shortDescription:
      "Residential open plots near Renigunta. Contact our team for the layout, plot sizes and current availability.",
    longDescription:
      "Sri Sai Satya Puram offers residential open plots near Renigunta, with quick access to Tirupati.\n\nThe full layout, photographs and plot list will be published here as soon as they are verified. Register your interest and our team will share details directly.",
    priceText: "₹66,000 per ankanam (launching offer) · Regular ₹69,000",
    priceValue: 66000,
    priceUnit: "PER_ANKANAM",
    highlights: ["Near Renigunta", "Quick access to Tirupati"],
    seoTitle: "Sri Sai Satya Puram — Open Plots near Renigunta",
    seoDescription:
      "Residential open plots at Sri Sai Satya Puram near Renigunta, Tirupati. Launching offer ₹66,000 per ankanam (regular ₹69,000). Enquire for availability.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 1,
  },

  /* 2 ------------------------------------------------------------------ */
  {
    name: "E-City",
    slug: "e-city-renigunta",
    stats: [{ label: "Acres", value: "4" }],
    brochure: "/images/ventures/e-city-renigunta/layout-brochure.webp",
    location: "Renigunta",
    address: "Beside NH-71 (Tirupati – Srikalahasti road), near Renigunta, Andhra Pradesh",
    shortDescription:
      "A gated layout beside NH-71 near Renigunta, with an entrance arch, compound wall, black-top roads and a landscaped park.",
    longDescription:
      "A compact residential layout beside NH-71, with 40 ft internal roads, two park areas and a proposed 60 ft road on one side.\n\nThe site already has an entrance arch with gate, a compound wall, black-top roads and a park with a gazebo (see site photographs).",
    plotSizeRange: "30 ft frontage, approx. 41–43 ft depth (plots 9–13)",
    approvalType: "TUDA",
    highlights: [
      "Beside 6-lane NH-71 (Tirupati – Srikalahasti road)",
      "Adjacent to the International Airport (as per brochure)",
      "Beside Tirupati Electronic Hub (as per brochure)",
      "15 min from Tirupati; 5 min from Renigunta Junction (as per brochure)",
      "Near IIT Tirupati, IISER, IIDT, Skill Development University and Culinary University",
      "Visakha – Chennai Industrial Corridor",
      "Srikalahasti Temple",
      "TUDA-approved 4-acre layout (as per brochure)",
    ],
    seoTitle: "E-City Renigunta — Gated Plots beside NH-71",
    seoDescription:
      "Gated residential layout beside NH-71 near Renigunta with entrance arch, compound wall, black-top roads and a landscaped park.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 2,
    amenities: ["internal_roads", "avenue_plantation", "entrance_arch", "landscape", "water_connection", "underground_drainage", "street_lights"],
    images: [
      img("COVER", "ecity-entrance.webp", 1600, 900, "E-City entrance arch with gate, compound wall and project signboard", "Entrance arch & compound wall"),
      img("SITE_PHOTO", "ecity-park-gazebo.webp", 1600, 900, "Landscaped park with tiled-roof gazebo and black-top path at E-City", "Park & gazebo"),
      img("LAYOUT", "ecity-layout-available.webp", 1216, 804, "E-City layout beside NH-71 with plots 9 to 13 highlighted in yellow", "Layout — available plots highlighted in yellow"),
      img("LAYOUT", "ecity-layout.webp", 1085, 620, "E-City layout plan with park, 40 ft roads and proposed 60 ft road", "Full layout plan"),
      img("LAYOUT", "ventures/e-city-renigunta/layout-brochure.webp", 899, 1599, "E-City brochure layout beside NH-71 with park, 40 ft roads, features and nearby landmarks (photographed sideways)", "Brochure layout with features"),
    ],
    plots: ["9", "10", "11", "12", "13"].map((n) => ({
      plotNumber: n,
      status: "AVAILABLE" as const,
      dimensions: "30 ft frontage (see layout)",
    })),
  },

  /* 3 ------------------------------------------------------------------ */
  {
    name: "R. Mallavaram Venture",
    slug: "r-mallavaram",
    location: "R. Mallavaram",
    address: "R. Mallavaram, near Tirupati, Andhra Pradesh",
    shortDescription: "A two-phase residential layout with a grid of 40 ft roads and a range of plot sizes.",
    longDescription:
      "The layout is planned in two phases, with every plot facing a 40 ft road.\n\nContact our team for the plots currently open in each phase.",
    plotSizeRange: "Approx. 30–48 ft frontage × 45–55 ft depth, larger corner plots",
    highlights: ["Phase 1 & Phase 2 planning", "Every plot on a 40 ft road", "Park area"],
    seoTitle: "R. Mallavaram Venture — Residential Plots near Tirupati",
    seoDescription: "Two-phase residential layout at R. Mallavaram near Tirupati with 40 ft roads and a range of plot sizes.",
    status: "PUBLISHED",
    saleStatus: "ENQUIRE",
    displayOrder: 3,
    amenities: ["internal_roads", "landscape"],
    images: [
      img("COVER", "r-mallavaram-layout.webp", 1200, 1600, "Phase 1 and Phase 2 layout plan with 40 ft roads and marked plots", "Phase 1 & Phase 2 layout"),
      img("LAYOUT", "r-mallavaram-layout.webp", 1200, 1600, "Phase 1 and Phase 2 layout plan with 40 ft roads and marked plots", "Phase 1 & Phase 2 layout"),
    ],
  },

  /* 4 — to be filled from the admin panel ------------------------------ */
  {
    name: "Prakruthi Siri — Macadamia Farm Plots (Phase 1)",
    slug: "prakruthi-siri-macadamia-farm-plots",
    location: "Mannavaram",
    address: "Near NTPCL, BHEL, Mannavaram and Nimmarallapalli, Tirupati District, Andhra Pradesh",
    shortDescription:
      "11-cent farm plots in a macadamia estate near NTPCL, BHEL and Mannavaram, each planted with 40 macadamia trees, with a plantation maintenance agreement.",
    longDescription:
      "Prakruthi Siri (Phase 1) offers 11-cent farm plots in a macadamia plantation estate near NTPCL, BHEL and Mannavaram. Each plot is registered in your name and comes planted with 40 macadamia trees.\n\nAs per the developer's brochure, the land is held under a 40-year agreement, the crop is expected from the 4th year, and full plantation maintenance and security are handled by G S Green Gold Agro Farms. Income figures quoted in the brochure are the developer's projections — please ask our team for the written agreement before investing.",
    priceText: "₹9,99,000 per 11-cent farm plot (spot registration)",
    priceValue: 999000,
    priceUnit: "TOTAL",
    plotSizeRange: "11 cents (with 40 macadamia plants)",
    stats: [
      { label: "Plot size (cents)", value: "11" },
      { label: "Macadamia trees per plot", value: "40" },
    ],
    highlights: [
      "Near NTPCL, BHEL, Mannavaram and Nimmarallapalli",
      "40 macadamia plants on every 11-cent farm plot",
      "40-year agreement; crop income from the 4th year (as per brochure)",
      "Plantation maintenance and security by G S Green Gold Agro Farms (as per brochure)",
      "Limited plots available",
    ],
    seoTitle: "Prakruthi Siri Macadamia Farm Plots near Mannavaram, Tirupati",
    seoDescription:
      "11-cent macadamia farm plots with 40 plants each near NTPCL, BHEL and Mannavaram, Tirupati. ₹9,99,000 per plot with spot registration.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 4,
    amenities: ["avenue_plantation", "security"],
  },

  /* Earlier ventures, kept as drafts (after slot 10) with their content -- */
  {
    name: "Divene City",
    slug: "divene-city",
    location: "Srikalahasti",
    address: "Near Srikalahasti Temple, Andhra Pradesh",
    shortDescription:
      "Residential plots about 6 km from Srikalahasti Temple, with roughly 1 km of road to the six-lane highway near Urandur.",
    longDescription:
      "A residential layout in the Srikalahasti area, approximately 6 km from the Srikalahasti Temple.\n\nAn approximately 1 km road links the site to the six-lane highway near Urandur.",
    plotSizeRange: "Approx. 27–40 ft frontage × 40–60 ft depth",
    highlights: [
      "Approx. 6 km from Srikalahasti Temple",
      "Approx. 1 km road to the six-lane highway near Urandur",
      "Opp. IIT Tirupati; adjacent to IISER Tirupati (as per brochure)",
      "International Airport (10 km, as per brochure)",
      "Adjacent to the Visakhapatnam – Chennai Industrial Corridor",
    ],
    status: "DRAFT",
    saleStatus: "ENQUIRE",
    displayOrder: 11,
    amenities: ["internal_roads", "childrens_play_area", "landscape"],
    images: [
      img("COVER", "divene-layout-marked.webp", 1200, 1600, "Layout plan with marked plots, 40 ft roads, 9 m roads and park", "Layout plan — marked plots"),
      img("LAYOUT", "divene-layout-marked.webp", 1200, 1600, "Layout plan with marked plots, 40 ft roads, 9 m roads and park", "Layout plan — marked plots"),
      img("BROCHURE", "divene-brochure.webp", 1200, 1599, "Project brochure with layout beside the Urandur–Srikalahasti master plan road and nearby landmarks", "Project brochure"),
    ],
  },
  {
    name: "Science City",
    slug: "science-city",
    stats: [{ label: "Acres", value: "20" }],
    brochure: "/images/ventures/science-city/layout-plan.webp",
    location: "IIT Tirupati corridor",
    address: "Near IIT Tirupati, Urandur – Srikalahasti road, Andhra Pradesh",
    shortDescription:
      "A large planned layout along the Urandur – Srikalahasti master plan road, opposite IIT Tirupati as per the brochure.",
    longDescription:
      "A planned residential layout with 40 ft roads, a large central garden and utility areas.\n\nIt sits along the existing 60 ft road, which is proposed to become the 100 ft major district master plan road (Urandur – Srikalahasti).",
    plotSizeRange: "Mostly 30 ft frontage × 40–60 ft depth",
    approvalType: "TUDA",
    highlights: [
      "Well-designed, TUDA-approved 20-acre layout (as per brochure)",
      "Existing 60 ft road, proposed as the 100 ft master plan road (Urandur – Srikalahasti)",
      "Opp. IIT Tirupati; adjacent to IISER Tirupati",
      "Govt. Electronic Hub; Automobile SEZ (5 km)",
      "Indian Culinary Institute; IIDT (International Institute of Digital Technology)",
      "International Airport (10 km); Rockman Industries Limited (2 km)",
      "Proposed Science & Environment University; proposed A.P. Tourism University; proposed ITIR",
      "Connected to NH 565 & NH 71 (6-lane roads)",
      "Adjacent to the Visakhapatnam – Chennai Industrial Corridor",
      "AP Small Scale Industrial Hub; AP Skill Development Center",
    ],
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 5,
    amenities: ["internal_roads", "avenue_plantation", "underground_drainage", "entrance_arch", "landscape", "water_connection", "street_lights"],
    images: [
      img("COVER", "ventures/science-city/entrance-arch.webp", 899, 683, "Science City entrance arch with gate and project signboard (artist's impression from the brochure)", "Entrance arch"),
      img("LAYOUT", "ventures/science-city/layout-plan.webp", 899, 1599, "Science City layout plan along the Urandur – Srikalahasti 100 ft master plan road, with features and nearby landmarks (photographed sideways)", "Layout plan with features & near by"),
      img("BROCHURE", "ventures/science-city/route-map.webp", 899, 887, "Science City route map near Jangalapalli village, IIT Tirupati, IISER, the 100 ft Srikalahasti road and NH-71", "Route map"),
      img("LAYOUT", "science-city-brochure.webp", 1819, 1195, "Science City layout brochure with highlighted plots, features and nearby landmarks", "Science City layout brochure"),
      img("LAYOUT", "science-city-location-map.webp", 720, 680, "Location map showing Science City near Jangalapalli, IIT Tirupati and IISER", "Location map"),
    ],
  },
  {
    name: "White Field Layout",
    slug: "white-field-layout",
    stats: [{ label: "Acres", value: "17.75" }, { label: "Parks", value: "2" }],
    location: "Airport area",
    address: "Kurakaluva village, Renigunta Mandal — near the airport, opp. Culinary Institute",
    shortDescription:
      "A large TUDA-approved layout near the airport, opposite the Culinary Institute, with two parks and 40 ft roads.",
    longDescription:
      "White Fields layout in Kurakaluva village, Renigunta Mandal, near Tirupati International Airport.\n\nThe layout plan records a total extent of 17.75 acres, with two park areas and 40 ft internal roads, along the existing 100 ft road towards Naidupet.",
    approvalType: "TUDA",
    highlights: ["Near the airport", "Opposite the Culinary Institute", "Along the existing 100 ft road towards Naidupet"],
    status: "DRAFT",
    saleStatus: "ENQUIRE",
    displayOrder: 12,
    amenities: ["internal_roads", "landscape"],
    images: [
      img("COVER", "whitefield-layout.webp", 662, 763, "White Fields layout plan, Kurakaluva village, Renigunta Mandal, with TUDA approval note", "White Fields layout plan (TUDA)"),
      img("LAYOUT", "whitefield-layout.webp", 662, 763, "White Fields layout plan, Kurakaluva village, Renigunta Mandal, with TUDA approval note", "White Fields layout plan (TUDA)"),
    ],
  },
  {
    name: "Opp. Amaraja Hospital",
    slug: "opp-amaraja-hospital",
    location: "Tirupati",
    address: "Opposite Amaraja Hospital",
    shortDescription: "Residential plots opposite Amaraja Hospital. Contact our team for the layout and current availability.",
    highlights: ["Opposite Amaraja Hospital"],
    status: "DRAFT",
    saleStatus: "ENQUIRE",
    displayOrder: 13,
  },

  /* 6 ------------------------------------------------------------------ */
  {
    name: "Mithra Estates — Estate 2",
    slug: "mithra-estates-thondamanadu",
    stats: [
      { label: "Plots", value: "300+" },
      { label: "Plot size (sft)", value: "1800+" },
    ],
    brochure: "/images/ventures/mithra-estates-thondamanadu/highlights-location-map.webp",
    location: "Thondamanadu",
    address: "Thondamanadu, near Srikalahasti, Tirupati District, Andhra Pradesh",
    shortDescription:
      "A TUDA-approved gated layout at Thondamanadu with 300+ villa plots from 1800 sq ft, beside Sri Ramanujacharya Group of Educational Institutes.",
    longDescription:
      "Estate 2 is a TUDA-approved, gated residential layout in the fast-growing Thondamanadu zone, with 40 ft and 30 ft CC roads, parks and a children's play area.\n\nThe site is adjacent to the Sri Ramanujacharya Group of Educational Institutes, about 5 minutes from the national highway and 10 minutes from Srikalahasti town (as per the brochure).",
    plotSizeRange: "1800 sq ft onwards",
    approvalType: "TUDA",
    highlights: [
      "Adjacent to Sri Ramanujacharya Group of Educational Institutes",
      "15 min drive to Tirupati International Airport",
      "5 min drive to the national highway (Tirupati – Srikalahasti 6-lane NH-71)",
      "10 min drive to Srikalahasti town; 25 min to Tirupati Smart City",
      "15 min drive to IIT Tirupati",
      "15 min drive to the Electronics Manufacturing Cluster",
      "5 min drive to TTD Sri Prasanna Venkateswara Swamy Temple, Thondamanadu",
      "20 min drive to Gudimallam Parasurameswara Temple; 90 min to Sri City",
    ],
    seoTitle: "Mithra Estates Estate 2, Thondamanadu — TUDA Approved Villa Plots",
    seoDescription:
      "TUDA-approved gated layout at Thondamanadu near Srikalahasti with villa plots from 1800 sq ft, 40 & 30 ft CC roads, parks and CCTV.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 6,
    amenities: ["entrance_arch", "internal_roads", "childrens_play_area", "landscape", "water_connection", "cctv", "avenue_plantation", "vastu", "security"],
    images: [
      img("COVER", "ventures/mithra-estates-thondamanadu/brochure-cover.webp", 899, 1049, "Mithra Estates brochure: TUDA approved, 300+ villa plots, 1800 sq ft onwards, Thondamanadu, with entrance arch (artist's impression)", "Brochure cover — Thondamanadu"),
      img("LAYOUT", "ventures/mithra-estates-thondamanadu/estate-2-layout.webp", 757, 1599, "Estate 2 layout plan with 40 ft and 30 ft roads, park, utility area and TUDA approval seal (photographed sideways)", "Estate 2 layout plan"),
      img("BROCHURE", "ventures/mithra-estates-thondamanadu/highlights-location-map.webp", 899, 1075, "Location highlights, project highlights and location map along the Tirupati – Srikalahasti 6-lane road (NH-71)", "Highlights & location map"),
    ],
  },

  /* 7 ------------------------------------------------------------------ */
  {
    name: "Sree Sathaya Sai Purram",
    slug: "sree-sathaya-sai-purram",
    stats: [{ label: "Acres", value: "15.2" }],
    brochure: "/images/ventures/sree-sathaya-sai-purram/brochure-cover.webp",
    location: "Renigunta",
    address: "Renigunta North City — Sy. No. 362/3B, 3B2, 3B3, Karakambadi group, Agraharam village, Renigunta Mandal, Tirupati District",
    shortDescription:
      "A TUDA-approved 15.2-acre gated layout at Renigunta North City with 40 ft roads, a park and clear title. Launching offer ₹66,000 per ankanam.",
    longDescription:
      "Open plots and individual houses in a TUDA-approved residential layout (L.P. No. 15/G1/2015) at Renigunta North City, spread over 15.2 acres with 40 ft roads and a large park.\n\nThe layout lies along the existing 60 ft road beside the Chennai – Hyderabad NH-716, minutes from Renigunta Railway Junction and Tirupati International Airport.",
    priceText: "₹66,000 per ankanam (launching offer) · Regular ₹69,000",
    priceValue: 66000,
    priceUnit: "PER_ANKANAM",
    plotSizeRange: "33 ft – 45 ft frontage (1 ankanam = 36 sq ft)",
    approvalType: "TUDA",
    approvalNumber: "L.P. No. 15/G1/2015",
    highlights: [
      "2 mins drive to Amara Multispeciality Hospital",
      "5 mins drive to Renigunta Railway Junction",
      "7 mins drive to Tirupati International Airport",
      "7 mins drive to the upcoming Tirupati Mega MICE project",
      "10 mins drive to the upcoming Judiciary Complex and International Sports Complex",
      "15 mins drive to Alipiri, TTD, Tirupati",
      "20 mins drive to IIT Tirupati",
      "Beside the Chennai – Hyderabad NH-716",
    ],
    seoTitle: "Sree Sathaya Sai Purram, Renigunta — TUDA Approved Plots",
    seoDescription:
      "TUDA-approved (L.P. No. 15/G1/2015) 15.2-acre gated layout at Renigunta North City. Launching offer ₹66,000 per ankanam, regular ₹69,000.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 7,
    amenities: ["internal_roads", "underground_drainage", "street_lights", "avenue_plantation", "childrens_play_area", "entrance_arch", "water_connection", "vastu", "security"],
    images: [
      img("COVER", "ventures/sree-sathaya-sai-purram/brochure-cover.webp", 899, 899, "Sree Sathaya Sai Purram, Renigunta North City brochure: open plots and individual houses, TUDA approved layout L.P. No. 15/G1/2015", "Brochure cover"),
      img("LAYOUT", "ventures/sree-sathaya-sai-purram/layout-master-plan.webp", 899, 1599, "TUDA approved layout master plan, 15.2 acres, Agraharam village, Renigunta Mandal, with project features (photographed sideways)", "Layout master plan & project features"),
      img("BROCHURE", "ventures/sree-sathaya-sai-purram/location-map.webp", 899, 749, "Location map and drive times to Amara Hospital, Renigunta Junction, Tirupati Airport, IIT Tirupati and Alipiri", "Location map & drive times"),
      img("BROCHURE", "ventures/sree-sathaya-sai-purram/price-offer.webp", 1600, 482, "Launching offer ₹66,000 per ankanam and regular price ₹69,000 per ankanam (36 sq ft)", "Launching offer & regular price"),
    ],
  },

  /* 8 — to be filled from the admin panel ------------------------------ */
  {
    name: "Red Sandalwood Farmland — Kings of Next Generations",
    slug: "red-sandalwood-farmland",
    shortDescription:
      "Red sandalwood (Pterocarpus santalinus) farmland plots. Contact our team for the location, plot sizes and pricing.",
    longDescription:
      "Own farmland planted with red sandalwood (Pterocarpus santalinus), a tree native to southern India that is prized for its rich red colour and used in woodworking, dyeing and traditional medicine.\n\nAs per the developer's brochure, the project is backed by a complete red sandalwood products business (soaps, cosmetics, idols, beads and wood). Ask our team for the exact location, plot sizes, pricing and agreement terms.",
    highlights: [
      "Red sandalwood (Pterocarpus santalinus) plantation farmland",
      "Developer runs a red sandalwood products industry (as per brochure)",
      "ISO 9001:2015 certified developer (as per brochure)",
    ],
    seoTitle: "Red Sandalwood Farmland Plots — Tirumalesh Developers",
    seoDescription: "Red sandalwood (Pterocarpus santalinus) farmland plots. Enquire for location, plot sizes and pricing.",
    status: "PUBLISHED",
    saleStatus: "ENQUIRE",
    displayOrder: 8,
    amenities: ["avenue_plantation"],
  },

  /* 9 ------------------------------------------------------------------ */
  {
    name: "Cloud City",
    slug: "cloud-city",
    brochure: "/images/ventures/cloud-city/location-map.webp",
    location: "Pallam Peta, Yerpedu",
    address: "Off the Yerpedu – Venkatagiri – Mumbai National Highway, near Pallam Peta Junction, Tirupati District",
    shortDescription:
      "A DTCP-approved residential and farmhouse layout near Pallam Peta Junction, with resort amenities — swimming pool, club house and kids' play area.",
    longDescription:
      "Cloud City combines a residential layout and a farmhouse layout off the Yerpedu – Venkatagiri – Mumbai National Highway, minutes from Pallam Peta Junction, IIT, IISER and the proposed IT Hub & DRDO.\n\nThe residential project has a grand entrance arch, all-round compound wall, 33 ft black-top roads, electricity, water connection to all sites and avenue plantation. The farmhouse project offers movable cottages / traditional houses with 33 ft metal roads and plantation in sites. Common amenities include a swimming pool, club house & resorts, kids' play area, open stage, senior citizen area and lotus pond.",
    approvalType: "DTCP",
    approvalNumber: "L.P. No. 9/2020/A",
    highlights: [
      "Near the Yerpedu – Mumbai (via Venkatagiri) National Highway",
      "Near IIT, IISER and the proposed IT Hub & DRDO",
      "In the Yerpedu – Srikalahasti node of the Vizag – Chennai and Chennai – Bangalore coastal corridors",
      "NBPPL in close proximity; near Hilltop SEZ (Footwear India Pvt. Ltd.)",
      "About 20 min drive to Tirupati International Airport",
    ],
    seoTitle: "Cloud City — DTCP Approved Residential & Farmhouse Plots near Pallam Peta",
    seoDescription:
      "DTCP-approved (L.P. No. 9/2020/A) residential and farmhouse layout near Pallam Peta Junction, Yerpedu, with swimming pool, club house and 24/7 security.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 9,
    amenities: ["entrance_arch", "security", "internal_roads", "street_lights", "water_connection", "landscape", "avenue_plantation", "swimming_pool", "club_house", "childrens_play_area"],
    images: [
      img("COVER", "ventures/cloud-city/brochure-cover.webp", 899, 1029, "Cloud City brochure cover: residential layout and farmhouse layout, DTCP approved L.P. No. 9/2020/A, off Yerpedu – Venkatagiri – Mumbai National Highway", "Brochure cover"),
      img("LAYOUT", "ventures/cloud-city/layout-plan.webp", 899, 1599, "Cloud City residential and farmhouse layout plan near Pallam Peta Junction, with project features and common amenities (photographed sideways)", "Residential & farmhouse layout"),
      img("BROCHURE", "ventures/cloud-city/location-map.webp", 899, 1599, "Cloud City layout highlights and location map near Pallam Peta Junction, IIT Tirupati, IISER and Yerpedu", "Highlights & location map"),
    ],
  },

  /* 10 ----------------------------------------------------------------- */
  {
    name: "Aadya Nagar",
    slug: "aadya-nagar",
    brochure: "/images/ventures/aadya-nagar/brochure-cover.webp",
    location: "Pallam Peta, Yerpedu",
    address: "Sy. No. 38/1, 39/1,2, 41/1, 42/10 & 43/2A & 3, Yerpedu Mandal, Tirupati District — beside Pallam Peta Junction on the Yerpedu – Venkatagiri – Mumbai Highway",
    shortDescription:
      "A TUDA-approved layout beside Pallam Peta Junction, near IIT & IISER, with 40 ft BT roads and a park. Ready for registration.",
    longDescription:
      "Aadya Nagar is a TUDA-approved residential layout beside Pallam Peta Junction on the Yerpedu – Venkatagiri – Mumbai Highway road, close to the IIT and IISER institutes.\n\nThe layout has clear title, 100% Vastu, an entrance gate with arch, an all-round compound wall, 24/7 security, a park with avenue plantation, 40 ft BT roads, sewerage and rainwater drains, electricity and water line connections. Plots are ready for registration.",
    approvalType: "TUDA",
    highlights: [
      "2 min to the prestigious DRDO",
      "Next to the proposed IT Hub and proposed Tourism University",
      "5 min to the central institutes IIT & IISER",
      "5 min to Hilltop SEZ (Footwear India Pvt. Ltd.)",
      "15 min drive to Tirupati International Airport",
      "Vizag – Chennai Coastal Corridor project in 24,000 acres",
      "2 min to CMR ECO Pvt. Ltd.",
    ],
    seoTitle: "Aadya Nagar, Pallam Peta — TUDA Approved Plots near IIT & IISER",
    seoDescription:
      "TUDA-approved layout beside Pallam Peta Junction near IIT & IISER Tirupati, with 40 ft BT roads, park and 24/7 security. Ready for registration.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 10,
    amenities: ["vastu", "entrance_arch", "security", "landscape", "avenue_plantation", "internal_roads", "sewerage", "underground_drainage", "street_lights", "water_connection", "childrens_play_area"],
    images: [
      img("COVER", "ventures/aadya-nagar/brochure-cover.webp", 898, 1372, "Aadya Nagar brochure: TUDA approved, beside Pallam Peta Junction near IIT & IISER institutes, with neighbourhood and layout highlights", "Brochure — highlights"),
      img("LAYOUT", "ventures/aadya-nagar/layout-location-map.webp", 899, 995, "Aadya Nagar layout plan with 40 ft BT roads and park, and location map around Pallam Peta Junction and Yerpedu", "Layout plan & location map"),
    ],
  },

  /* Old entry — kept unpublished, never shown on the public site ------- */
  {
    name: "R. Agraharam Layout",
    slug: "r-agraharam-layout",
    stats: [{ label: "Acres", value: "15.2" }, { label: "Parks", value: "1" }],
    location: "Renigunta",
    address: "Sy. No. 362/3B, 3B2, 3B3, Karakambadi group, R. Agraharam village, Renigunta Mandal",
    shortDescription:
      "A TUDA-approved residential layout near Renigunta with 40 ft internal roads and a dedicated park.",
    longDescription:
      "Residential layout in Sy. No. 362/3B, 3B2 and 3B3 of the Karakambadi group, R. Agraharam village, Renigunta Mandal.\n\nThe approved layout plan records a total extent of Ac 15.20, including an Ac 1.52 park and 40 ft internal roads.",
    approvalType: "TUDA",
    approvalNumber: "L.P. No. 15/G1/2015",
    highlights: [
      "Location plan shows the site near Renigunta Railway Junction",
      "Existing road earmarked for widening to 60 ft",
      "TUDA master plan 80 ft road and NH-716 alongside",
    ],
    status: "DRAFT",
    saleStatus: "ENQUIRE",
    displayOrder: 99,
    amenities: ["internal_roads", "landscape"],
    images: [
      img("COVER", "agraharam-master-plan.webp", 720, 771, "Layout master plan with highlighted plots, Karakambadi group / Agraharam village, Renigunta Mandal", "Layout master plan — highlighted plots"),
      img("LAYOUT", "agraharam-master-plan.webp", 720, 771, "Layout master plan with highlighted plots, Karakambadi group / Agraharam village, Renigunta Mandal", "Layout master plan — highlighted plots"),
      img("LAYOUT", "agraharam-tuda-layout.webp", 1830, 2520, "TUDA approved layout plan, Sy. No. 362/3B, 3B2, 3B3, R. Agraharam village, Renigunta Mandal", "Approved layout plan — TUDA L.P. No. 15/G1/2015"),
    ],
  },
];

export const locations: { name: string; slug: string; description: string; mapQuery: string; imageUrl?: string; imageWidth?: number; imageHeight?: number }[] = [
  {
    name: "Renigunta",
    slug: "renigunta",
    description:
      "Home to Tirupati International Airport and Renigunta Railway Junction, with NH-71 and NH-716 running through — one of the best-connected growth areas around Tirupati.",
    mapQuery: "Renigunta, Tirupati, Andhra Pradesh",
    imageUrl: "/images/ecity-entrance.webp",
    imageWidth: 1600,
    imageHeight: 900,
  },
  {
    name: "R. Mallavaram",
    slug: "r-mallavaram",
    description: "A developing residential pocket near Tirupati with planned layouts and wide internal roads.",
    mapQuery: "R Mallavaram, Tirupati, Andhra Pradesh",
  },
  {
    name: "Srikalahasti",
    slug: "srikalahasti",
    description:
      "The temple town of Srikalahasti, linked to Tirupati and the IIT corridor by the six-lane NH-71 and the Urandur – Srikalahasti master plan road.",
    mapQuery: "Srikalahasti, Andhra Pradesh",
  },
  {
    name: "IIT Tirupati corridor",
    slug: "iit-tirupati-corridor",
    description:
      "The education and industry corridor around IIT Tirupati, IISER and the Electronic Hub, along the Jangalapalli – Srikalahasti 100 ft road.",
    mapQuery: "IIT Tirupati, Yerpedu, Andhra Pradesh",
    imageUrl: "/images/science-city-location-map.webp",
    imageWidth: 720,
    imageHeight: 680,
  },
  {
    name: "Thondamanadu",
    slug: "thondamanadu",
    description:
      "A fast-growing zone near Srikalahasti, home to the TTD Sri Prasanna Venkateswara Swamy Temple, a few minutes from the Tirupati – Srikalahasti six-lane NH-71.",
    mapQuery: "Thondamanadu, Andhra Pradesh",
    imageUrl: "/images/ventures/mithra-estates-thondamanadu/brochure-cover.webp",
    imageWidth: 899,
    imageHeight: 1049,
  },
  {
    name: "Pallam Peta, Yerpedu",
    slug: "pallam-peta-yerpedu",
    description:
      "Around Pallam Peta Junction on the Yerpedu – Venkatagiri – Mumbai highway, close to IIT Tirupati, IISER, the proposed IT Hub & DRDO and the Vizag – Chennai coastal corridor.",
    mapQuery: "Pallam Peta Junction, Yerpedu, Andhra Pradesh",
  },
  {
    name: "Mannavaram",
    slug: "mannavaram",
    description: "Farmland near the NTPC–BHEL project at Mannavaram and Nimmarallapalli, north of Tirupati.",
    mapQuery: "Mannavaram, Andhra Pradesh",
  },
  {
    name: "Airport area",
    slug: "airport-area",
    description: "Layouts close to Tirupati International Airport and the Indian Culinary Institute.",
    mapQuery: "Tirupati International Airport, Renigunta, Andhra Pradesh",
  },
  {
    name: "Tirupati",
    slug: "tirupati",
    description: "The temple city at the heart of the region, with every venture within easy reach.",
    mapQuery: "Tirupati, Andhra Pradesh",
  },
];

export const galleryItems: { type: "SITE_PHOTO" | "LAYOUT" | "DOCUMENT"; title: string; alt: string; url: string; width: number; height: number }[] = [
  {
    type: "DOCUMENT",
    title: "Hitech City — brochure & amenities",
    alt: "Hitech City brochure cover with entrance arch and amenities list",
    url: "/images/hitech-city-flyer.webp",
    width: 1818,
    height: 2572,
  },
  {
    type: "LAYOUT",
    title: "Hitech City — layout plan",
    alt: "Hitech City layout plan along the Jangalapalli to Srikalahasti 100 ft road with location highlights",
    url: "/images/hitech-city-layout.webp",
    width: 1818,
    height: 2572,
  },
];

export const siteSettings = {
  companyName: "Tirumalesh Developers",
  tagline: "Your Dream Plot. Your Future Investment.",
  phone: "+91 91822 69660",
  whatsapp: "919182269660",
  whatsappMessage: "Hello Tirumalesh Developers, I would like to know more about your plots.",
  heroTitle: "Your Dream Plot. Your Future Investment.",
  heroSubtitle:
    "Premium residential open plots in strategically located destinations around Tirupati, Renigunta, R. Mallavaram and Srikalahasti.",
  heroImageUrl: "/images/founder.webp",
  heroImageWidth: 1536,
  heroImageHeight: 1024,
  logoUrl: "/images/logo.png",
  logoWidth: 1204,
  logoHeight: 751,
  aboutText:
    "Tirumalesh Developers helps families and investors own residential open plots in the fast-growing Tirupati region. Our focus is simple: well-located layouts, clear project information and honest guidance — so every buyer can choose a plot with confidence.\n\nFrom Renigunta and the airport corridor to R. Mallavaram and the Srikalahasti side, each venture is selected for its access to highways, institutions and everyday amenities.",
};
