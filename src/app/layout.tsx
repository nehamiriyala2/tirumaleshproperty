import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { ViewerProvider } from "@/components/viewer/Viewer";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Residential Open Plots around Tirupati`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "open plots Tirupati",
    "plots in Renigunta",
    "R. Mallavaram plots",
    "Srikalahasti plots",
    "TUDA approved layouts",
    "residential plots Andhra Pradesh",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [{ url: site.founder.image.src, width: site.founder.image.width, height: site.founder.image.height }],
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/logo-mark.png", apple: "/images/logo-256.png" },
};

export const viewport: Viewport = {
  themeColor: "#06163a",
  width: "device-width",
  initialScale: 1,
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: site.name,
  url: site.url,
  logo: `${site.url}${site.logo.src}`,
  description: site.description,
  areaServed: ["Tirupati", "Renigunta", "R. Mallavaram", "Srikalahasti"],
  ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
  ...(site.contact.email ? { email: site.contact.email } : {}),
  ...(site.contact.address ? { address: site.contact.address } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${manrope.variable} ${playfair.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-[200] rounded-lg bg-gold-500 px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <ViewerProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppFloat />
        </ViewerProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
