import type { Metadata, Viewport } from "next";
import { Manrope, Noto_Sans_Telugu, Playfair_Display } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-url";
import { getLang } from "@/lib/i18n/server";
import { Suspense } from "react";
import NavigationProgress from "@/components/NavigationProgress";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], variable: "--font-telugu", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tirumalesh Developers | Residential Open Plots around Tirupati",
    template: "%s | Tirumalesh Developers",
  },
  description:
    "Residential open plots in strategically located destinations around Tirupati, Renigunta, R. Mallavaram and Srikalahasti, Andhra Pradesh.",
  icons: { icon: "/images/logo-mark.png", apple: "/images/logo-256.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#06163a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html
      lang={lang === "te" ? "te-IN" : "en-IN"}
      className={`${manrope.variable} ${playfair.variable} ${telugu.variable}`}
      // Lets Next.js turn smooth scrolling off during page changes (no visible "jump" when a new page opens).
      data-scroll-behavior="smooth"
    >
      <body>
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
