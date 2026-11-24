/**
 * Single source of truth for every venture shown on the site.
 *
 * Editing guide
 * - Pricing is intentionally NOT stored or shown anywhere. Visitors are asked to enquire.
 * - Only add facts that are confirmed. Fields you leave empty are hidden on the site,
 *   or shown as "Details on request".
 * - `brochureFacts` are claims copied from a supplied brochure; the UI labels them as such.
 * - `pin` must be an exact, verified site location. When it is empty no "Google Maps"
 *   button is shown for that venture; the Locations map uses the broader `area` instead.
 * - `verify` is an internal checklist and is never rendered.
 */

export type Img = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type Status = "available" | "enquire" | "coming-soon";

export type Venture = {
  slug: string;
  /** Badge text, e.g. "Venture 2". */
  badge: string;
  name: string;
  /** Location line shown on cards. */
  location: string;
  /** Broad area used for the map and location filters. */
  area: string;
  /** Area-level Google Maps search (never an invented coordinate). */
  areaMapQuery: string;
  /** Exact site pin — only when verified. */
  pin?: { lat: number; lng: number } | { url: string };
  status: Status;
  statusLabel: string;
  summary: string;
  overview: string[];
  connectivity: string[];
  /** Facts taken from a supplied brochure — displayed with a "per brochure" label. */
  brochureFacts?: { heading: string; items: string[] };
  availablePlots?: { numbers: string[]; note?: string };
  plotDimensions?: string;
  approval?: { label: string; note: string };
  cover?: Img;
  layouts: Img[];
  photos: Img[];
  amenityPhotos?: Img[];
  documents: Img[];
  brochures?: Img[];
  amenities?: string[];
  /** Internal checklist of facts still awaiting confirmation. Not rendered. */
  verify: string[];
};

const I = (
  src: string,
  width: number,
  height: number,
  alt: string,
  caption?: string,
): Img => ({ src: `/images/${src}`, width, height, alt, caption });

/* ---------- shared images ---------- */
const img = {
  agraharamTuda: I(
    "agraharam-tuda-layout.webp", 1830, 2520,
    "TUDA approved layout plan, Sy. No. 362/3B, 3B2, 3B3, R. Agraharam village, Renigunta Mandal",
    "Approved layout plan — TUDA L.P. No. 15/G1/2015",
  ),
  agraharamMaster: I(
    "agraharam-master-plan.webp", 720, 771,
    "Layout master plan with highlighted plots, Karakambadi group / Agraharam village, Renigunta Mandal",
    "Layout master plan — highlighted plots",
  ),
  ecityAvailable: I(
    "ecity-layout-available.webp", 1216, 804,
    "E-City layout beside NH-71 with plots 9 to 13 highlighted in yellow",
    "Layout — available plots highlighted in yellow",
  ),
  ecityLayout: I(
    "ecity-layout.webp", 1085, 620,
    "E-City layout plan with park, 40 ft roads and proposed 60 ft road",
    "Full layout plan",
  ),
  ecityEntrance: I(
    "ecity-entrance.webp", 1600, 900,
    "E-City entrance arch with gate, compound wall and project signboard",
    "Entrance arch & compound wall",
  ),
  ecityPark: I(
    "ecity-park-gazebo.webp", 1600, 900,
    "Landscaped park with tiled-roof gazebo and black-top path at E-City",
    "Park & gazebo",
  ),
  rMallavaramLayout: I(
    "r-mallavaram-layout.webp", 1200, 1600,
    "Phase 1 and Phase 2 layout plan with 40 ft roads and marked plots",
    "Phase 1 & Phase 2 layout",
  ),
  diveneLayout: I(
    "divene-layout-marked.webp", 1200, 1600,
    "Layout plan with marked plots, 40 ft roads, 9 m roads and park",
    "Layout plan — marked plots",
  ),
  diveneBrochure: I(
    "divene-brochure.webp", 1200, 1599,
    "Project brochure with layout beside the Urandur–Srikalahasti master plan road and nearby landmarks",
    "Project brochure",
  ),
  scienceBrochure: I(
    "science-city-brochure.webp", 1819, 1195,
    "Science City layout brochure with highlighted plots, features and nearby landmarks",
    "Science City layout brochure",
  ),
  scienceMap: I(
    "science-city-location-map.webp", 720, 680,
    "Location map showing Science City near Jangalapalli, IIT Tirupati, IISER and the Srikalahasti 100 ft road",
    "Location map",
  ),
  whitefield: I(
    "whitefield-layout.webp", 662, 763,
    "White Fields layout plan, Kurakaluva village, Renigunta Mandal, with TUDA approval note",
    "White Fields layout plan (TUDA)",
  ),
};

/** Brochures supplied without a confirmed venture — shown in the Gallery only. */
export const extraBrochures: Img[] = [
  I(
    "hitech-city-flyer.webp", 1818, 2572,
    "Hitech City brochure cover with entrance arch and amenities list",
    "Hitech City — brochure & amenities",
  ),
  I(
    "hitech-city-layout.webp", 1818, 2572,
    "Hitech City layout plan along the Jangalapalli to Srikalahasti 100 ft road with location highlights",
    "Hitech City — layout plan",
  ),
];

export const ventures: Venture[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "r-agraharam-layout",
    badge: "Venture 1",
    name: "R. Agraharam Layout",
    location: "R. Agraharam, Renigunta Mandal",
    area: "Renigunta",
    areaMapQuery: "Renigunta, Tirupati, Andhra Pradesh",
    status: "enquire",
    statusLabel: "Enquire for availability",
    summary:
      "A TUDA-approved residential layout near Renigunta with 40 ft internal roads and a dedicated park.",
    overview: [
      "Residential layout in Sy. No. 362/3B, 3B2 and 3B3 of the Karakambadi group, R. Agraharam village, Renigunta Mandal.",
      "The approved layout plan records a total extent of Ac 15.20, including an Ac 1.52 park and 40 ft internal roads.",
    ],
    connectivity: [
      "Location plan shows the site near Renigunta Railway Junction",
      "Existing road along the layout earmarked for widening to 60 ft",
      "Master plan shows the TUDA master plan 80 ft road and the Chennai–Hyderabad NH-716 alongside",
    ],
    availablePlots: {
      numbers: [],
      note: "Plots highlighted on the master plan are being confirmed — contact us for the current list.",
    },
    plotDimensions:
      "Mostly 33 ft and 40 ft frontages with depths from about 54 ft to 81 ft, as drawn on the approved layout. Each plot's exact size is marked on the plan.",
    approval: {
      label: "TUDA L.P. No. 15/G1/2015",
      note: "Approved layout plan, dated 22-04-2015, subject to the conditions in the TUDA proceedings. The plan notes that plots 26–35 and 61–74 were mortgaged to TUDA.",
    },
    cover: img.agraharamMaster,
    layouts: [img.agraharamMaster, img.agraharamTuda],
    photos: [],
    documents: [img.agraharamTuda],
    amenities: ["40 ft internal roads", "Ac 1.52 park area", "Road widening provision on the existing road"],
    verify: [
      "Confirm this is the 'Venture 1 – existing project' and its marketing name",
      "Confirm which highlighted plots are currently available",
      "Exact site pin",
      "Site photographs",
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "e-city-renigunta",
    badge: "Venture 2",
    name: "E-City",
    location: "Renigunta, Andhra Pradesh",
    area: "Renigunta",
    areaMapQuery: "Renigunta, Tirupati, Andhra Pradesh",
    status: "available",
    statusLabel: "Plots available",
    summary:
      "A gated layout beside NH-71 near Renigunta, with an entrance arch, compound wall, black-top roads and a landscaped park.",
    overview: [
      "A compact residential layout beside NH-71, with 40 ft internal roads, two park areas and a proposed 60 ft road on one side.",
      "The site already has an entrance arch with gate, a compound wall, black-top roads and a park with a gazebo (see site photographs).",
    ],
    connectivity: ["Beside NH-71 (Tirupati – Srikalahasti road)", "Near Renigunta"],
    brochureFacts: {
      heading: "As stated in the project brochure",
      items: [
        "Adjacent to the International Airport",
        "Beside 6-lane NH-71 (Tirupati – Srikalahasti Road)",
        "Beside Tirupati Electronic Hub",
        "15 min from Tirupati; 5 min from Renigunta Junction",
        "Near Tirupati IIT, IISER, IIDT, Skill Development University and Culinary University",
        "Industrial Corridor (Visakha – Chennai)",
        "Srikalahasti Temple",
        "TUDA-approved 4-acre layout",
      ],
    },
    availablePlots: {
      numbers: ["9", "10", "11", "12", "13"],
      note: "Highlighted in yellow on the layout map.",
    },
    plotDimensions:
      "Plots 9–13 have a 30 ft frontage with depths of roughly 41–43 ft, as marked on the layout. Please refer to the layout for the exact size of each plot.",
    cover: img.ecityEntrance,
    layouts: [img.ecityAvailable, img.ecityLayout],
    photos: [img.ecityEntrance],
    amenityPhotos: [img.ecityPark],
    documents: [],
    amenities: [
      "40 ft wide black-top roads with green plantation",
      "Laid-out drainage system",
      "Secured entrance gate & arch",
      "Pillar-based compound wall",
      "Developed garden & landscaped park",
      "Electricity & water facilities, UDS connection",
    ],
    verify: [
      "Exact site pin",
      "TUDA approval document (brochure shows a TUDA seal only)",
      "Plot 32 is also highlighted on the supplied map — confirm whether it is available",
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "r-mallavaram",
    badge: "Venture 3",
    name: "R. Mallavaram Venture",
    location: "R. Mallavaram, near Tirupati",
    area: "R. Mallavaram",
    areaMapQuery: "R Mallavaram, Tirupati, Andhra Pradesh",
    status: "enquire",
    statusLabel: "Enquire for availability",
    summary:
      "A two-phase residential layout with a grid of 40 ft roads and a range of plot sizes.",
    overview: [
      "The layout is planned in two phases, with every plot facing a 40 ft road.",
      "Contact our team for the plots currently open in each phase.",
    ],
    connectivity: [],
    plotDimensions:
      "Plots of roughly 30–48 ft frontage and 45–55 ft depth, with larger corner plots, as marked on the layout.",
    cover: img.rMallavaramLayout,
    layouts: [img.rMallavaramLayout],
    photos: [],
    documents: [],
    amenities: ["40 ft internal roads", "Phase 1 & Phase 2 planning", "Park area"],
    verify: [
      "Confirm the Phase 1 / Phase 2 layout belongs to R. Mallavaram",
      "Meaning of the orange-marked plots (available or sold)",
      "Project photographs",
      "Exact site pin and approval details",
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "divene-city",
    badge: "Featured",
    name: "Divene City",
    location: "Near Srikalahasti Temple",
    area: "Srikalahasti",
    areaMapQuery: "Srikalahasti, Andhra Pradesh",
    status: "enquire",
    statusLabel: "Enquire for availability",
    summary:
      "Residential plots about 6 km from Srikalahasti Temple, with roughly 1 km of road to the six-lane highway near Urandur.",
    overview: [
      "A residential layout in the Srikalahasti area, approximately 6 km from the Srikalahasti Temple.",
      "An approximately 1 km road links the site to the six-lane highway near Urandur.",
    ],
    connectivity: [
      "Approx. 6 km from Srikalahasti Temple",
      "Approx. 1 km road to the six-lane highway near Urandur",
    ],
    brochureFacts: {
      heading: "Nearby, as listed in the brochure",
      items: [
        "Opp. IIT Tirupati; adjacent to IISER Tirupati",
        "Govt. Electronic Hub; Automobile SEZ (5 km)",
        "Indian Culinary Institute; IIDT",
        "International Airport (10 km)",
        "Rockman Industries Limited (2 km)",
        "Connected to NH 565 & NH 71 (6-lane roads)",
        "Adjacent to the Visakhapatnam – Chennai Industrial Corridor",
      ],
    },
    plotDimensions:
      "Plots of roughly 27–40 ft frontage and 40–60 ft depth, as marked on the layout.",
    cover: img.diveneLayout,
    layouts: [img.diveneLayout],
    photos: [],
    documents: [],
    brochures: [img.diveneBrochure],
    amenities: ["40 ft internal roads", "9 m wide roads", "Children's park & green area", "Utility area"],
    verify: [
      "Confirm the venture number for Divene City",
      "Confirm the supplied Urandur–Srikalahasti brochure/layout belongs to Divene City",
      "Meaning of the orange-marked plots",
      "Exact site pin",
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "science-city",
    badge: "Venture 4",
    name: "Science City",
    location: "Near IIT Tirupati, Urandur – Srikalahasti road",
    area: "IIT Tirupati corridor",
    areaMapQuery: "IIT Tirupati, Yerpedu, Andhra Pradesh",
    status: "enquire",
    statusLabel: "Enquire for availability",
    summary:
      "A large planned layout along the Urandur – Srikalahasti master plan road, opposite IIT Tirupati as per the brochure.",
    overview: [
      "A planned residential layout with 40 ft roads, a large central garden and utility areas.",
      "It sits along the existing 60 ft road, which is proposed to become the 100 ft major district master plan road (Urandur – Srikalahasti).",
    ],
    connectivity: [
      "Existing 60 ft road, proposed as the 100 ft major district master plan road (Urandur – Srikalahasti)",
      "Location map shows the site near Jangalapalli village, IIT Tirupati and IISER",
    ],
    brochureFacts: {
      heading: "As stated in the project brochure",
      items: [
        "Well-designed, TUDA-approved 20-acre layout",
        "Opp. IIT Tirupati; adjacent to IISER Tirupati",
        "Govt. Electronic Hub; Automobile SEZ (5 km)",
        "International Airport (10 km); Rockman Industries Limited (2 km)",
        "Indian Culinary Institute; IIDT; proposed ITIR",
        "Connected to NH 565 & NH 71 (6-lane roads)",
        "Adjacent to the Visakhapatnam – Chennai Industrial Corridor",
      ],
    },
    availablePlots: {
      numbers: [],
      note: "Plots are highlighted on the brochure layout — contact us to confirm which are currently open.",
    },
    plotDimensions:
      "Mostly 30 ft frontages with depths of about 40–60 ft, as marked on the layout.",
    cover: img.scienceBrochure,
    layouts: [img.scienceBrochure, img.scienceMap],
    photos: [],
    documents: [],
    amenities: [
      "40 ft wide black-top roads with green plantation",
      "Laid-out drainage system",
      "Secured entrance gate & arch",
      "Pillar-based compound wall",
      "Garden with landscaping",
      "Electricity & water facilities",
    ],
    verify: ["Exact site pin", "TUDA approval document", "Current available plot list", "Site photographs"],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "sri-satya-sai-puram",
    badge: "Venture 5",
    name: "Sri Satya Sai Puram",
    location: "Near Renigunta",
    area: "Renigunta",
    areaMapQuery: "Renigunta, Tirupati, Andhra Pradesh",
    status: "coming-soon",
    statusLabel: "Details coming soon",
    summary:
      "Residential plots near Renigunta. Project details are being finalised — register your interest for early information.",
    overview: [
      "Full project details, the layout and photographs will be published here once they are verified.",
      "Register your interest and our team will share details directly.",
    ],
    connectivity: ["Near Renigunta"],
    layouts: [],
    photos: [],
    documents: [],
    verify: ["Pin location", "Price/approval/layout", "Project images"],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "opp-amaraja-hospital",
    badge: "Venture 6",
    name: "Opp. Amaraja Hospital",
    location: "Opposite Amaraja Hospital",
    area: "Tirupati",
    areaMapQuery: "Tirupati, Andhra Pradesh",
    status: "enquire",
    statusLabel: "Enquire for availability",
    summary:
      "Residential plots opposite Amaraja Hospital. Contact our team for the layout and current availability.",
    overview: [
      "A residential plot opportunity opposite Amaraja Hospital.",
      "The layout and photographs will be published here once verified.",
    ],
    connectivity: ["Opposite Amaraja Hospital"],
    layouts: [],
    photos: [],
    documents: [],
    verify: ["Exact location / pin", "Layout", "Photographs", "Whether this is the same venture as White Field Layout"],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "white-field-layout",
    badge: "Venture 6",
    name: "White Field Layout",
    location: "Near the airport, opp. Culinary Institute",
    area: "Airport area",
    areaMapQuery: "Tirupati International Airport, Renigunta, Andhra Pradesh",
    status: "enquire",
    statusLabel: "Enquire for availability",
    summary:
      "A large TUDA-approved layout near the airport, opposite the Culinary Institute, with two parks and 40 ft roads.",
    overview: [
      "White Fields layout in Kurakaluva village, Renigunta Mandal, near Tirupati International Airport.",
      "The layout plan records a total extent of 17.75 acres, with two park areas and 40 ft internal roads, along the existing 100 ft road towards Naidupet.",
    ],
    connectivity: [
      "Near the airport",
      "Opposite the Culinary Institute",
      "Along the existing 100 ft road towards Naidupet",
    ],
    approval: {
      label: "TUDA final approval",
      note: "The layout plan carries a final-approval note from TUDA. See the document below for the full reference.",
    },
    cover: img.whitefield,
    layouts: [img.whitefield],
    photos: [],
    documents: [img.whitefield],
    amenities: ["40 ft internal roads", "Two park areas", "Frontage on the 100 ft road"],
    verify: ["Exact site pin", "Available plot list", "Site photographs"],
  },
];

export const getVenture = (slug: string) => ventures.find((v) => v.slug === slug);

/** Ventures without the internal `verify` checklist — safe to pass to client components. */
export const publicVentures = (): Venture[] => ventures.map((v) => ({ ...v, verify: [] }));

/** Distinct areas, in first-seen order. */
export const areas = Array.from(new Set(ventures.map((v) => v.area)));

export type GalleryItem = Img & { group: "Site Photos" | "Layouts" | "Brochures" | "Documents"; venture?: string };

export const galleryItems: GalleryItem[] = (() => {
  const seen = new Set<string>();
  const out: GalleryItem[] = [];
  const push = (i: Img, group: GalleryItem["group"], venture?: string) => {
    const key = `${group}:${i.src}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ ...i, group, venture });
  };
  for (const v of ventures) {
    v.photos.forEach((i) => push(i, "Site Photos", v.name));
    v.amenityPhotos?.forEach((i) => push(i, "Site Photos", v.name));
  }
  for (const v of ventures) v.layouts.forEach((i) => push(i, "Layouts", v.name));
  for (const v of ventures) v.brochures?.forEach((i) => push(i, "Brochures", v.name));
  extraBrochures.forEach((i) => push(i, "Brochures"));
  for (const v of ventures) v.documents.forEach((i) => push(i, "Documents", v.name));
  return out;
})();
