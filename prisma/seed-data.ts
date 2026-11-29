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
};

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

const draft = (n: number): SeedVenture => ({
  name: `Venture ${n} (draft)`,
  slug: `venture-${n}`,
  shortDescription: "Placeholder — fill in the details, upload images and publish from the admin panel.",
  status: "DRAFT",
  saleStatus: "ENQUIRE",
  displayOrder: n,
});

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
    priceText: "₹65,000 per ankanam",
    priceValue: 65000,
    priceUnit: "PER_ANKANAM",
    highlights: ["Near Renigunta", "Quick access to Tirupati"],
    seoTitle: "Sri Sai Satya Puram — Open Plots near Renigunta",
    seoDescription: "Residential open plots at Sri Sai Satya Puram near Renigunta, Tirupati. ₹65,000 per ankanam. Enquire for availability.",
    status: "PUBLISHED",
    saleStatus: "AVAILABLE",
    displayOrder: 1,
  },

  /* 2 ------------------------------------------------------------------ */
  {
    name: "E-City",
    slug: "e-city-renigunta",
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
  draft(4),

  /* 5–8: earlier ventures, kept as drafts with their content ----------- */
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
    displayOrder: 5,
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
    location: "IIT Tirupati corridor",
    address: "Near IIT Tirupati, Urandur – Srikalahasti road, Andhra Pradesh",
    shortDescription:
      "A large planned layout along the Urandur – Srikalahasti master plan road, opposite IIT Tirupati as per the brochure.",
    longDescription:
      "A planned residential layout with 40 ft roads, a large central garden and utility areas.\n\nIt sits along the existing 60 ft road, which is proposed to become the 100 ft major district master plan road (Urandur – Srikalahasti).",
    plotSizeRange: "Mostly 30 ft frontage × 40–60 ft depth",
    highlights: [
      "Existing 60 ft road, proposed as the 100 ft master plan road (Urandur – Srikalahasti)",
      "Opp. IIT Tirupati; adjacent to IISER Tirupati (as per brochure)",
      "Govt. Electronic Hub; Automobile SEZ (5 km, as per brochure)",
      "Connected to NH 565 & NH 71 (6-lane roads)",
    ],
    status: "DRAFT",
    saleStatus: "ENQUIRE",
    displayOrder: 6,
    amenities: ["internal_roads", "avenue_plantation", "entrance_arch", "landscape", "water_connection", "street_lights"],
    images: [
      img("COVER", "science-city-brochure.webp", 1819, 1195, "Science City layout brochure with highlighted plots, features and nearby landmarks", "Science City layout brochure"),
      img("LAYOUT", "science-city-brochure.webp", 1819, 1195, "Science City layout brochure with highlighted plots, features and nearby landmarks", "Science City layout brochure"),
      img("LAYOUT", "science-city-location-map.webp", 720, 680, "Location map showing Science City near Jangalapalli, IIT Tirupati and IISER", "Location map"),
    ],
  },
  {
    name: "White Field Layout",
    slug: "white-field-layout",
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
    displayOrder: 7,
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
    displayOrder: 8,
  },
  draft(9),
  draft(10),

  /* Old entry — kept unpublished, never shown on the public site ------- */
  {
    name: "R. Agraharam Layout",
    slug: "r-agraharam-layout",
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
