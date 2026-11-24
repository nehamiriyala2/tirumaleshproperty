/**
 * Company-wide settings. Fill in the empty contact fields once confirmed —
 * every button, link and footer entry on the site reads from here.
 * Empty values are hidden automatically (nothing placeholder-like is shown).
 */
export const site = {
  name: "Tirumalesh Developers",
  shortName: "Tirumalesh",
  tagline: "Your Dream Plot. Your Future Investment.",
  description:
    "Residential open plots in strategically located destinations around Tirupati, Renigunta, R. Mallavaram and Srikalahasti, Andhra Pradesh.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  contact: {
    /** Display phone, e.g. "+91 98765 43210". */
    phone: "+91 91822 69660",
    /** WhatsApp number in international format, digits only, e.g. "919876543210". */
    whatsapp: "919182269660",
    email: "",
    address: "",
    officeHours: "",
  },

  /** Leave a value empty to hide that icon. */
  social: {
    facebook: "",
    instagram: "",
    youtube: "",
  },

  founder: {
    /** Name and title of the person in the portrait — add once confirmed. */
    name: "",
    title: "",
    image: { src: "/images/founder.webp", width: 1536, height: 1024 },
  },

  logo: { src: "/images/logo.png", width: 1204, height: 751 },
} as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Our Ventures", href: "/ventures" },
  { label: "Locations", href: "/locations" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
] as const;
