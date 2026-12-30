import type { Metadata, Viewport } from "next";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Inter, Space_Grotesk, Space_Mono, Instrument_Serif } from "next/font/google";
import "@/styles/globals.css";
import { siteConfig } from "@/site.config";
import { HOME_TITLE_LEAD, resolveDocumentTitle } from "@/lib/seo";
import { AppShell } from "@/components/AppShell";
import { ScrollManager } from "@/components/ScrollManager";
import { OrganizationJsonLd } from "@/components/seo/JsonLd";

// Inter and Space Grotesk are the LCP text (body paragraphs and the H1).
// Space Mono is only the small eyebrow and badge, and Instrument Serif is not
// applied on these templates. Those two families stay available with
// display:swap and are not preloaded, so they do not compete with the LCP
// font or the hero image.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: resolveDocumentTitle(HOME_TITLE_LEAD).text,
    template: `%s | ${siteConfig.companyName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.companyName,
  // Title, description, and url are set per page. Leaving them off here stops
  // every route from inheriting the homepage Open Graph tags.
  openGraph: {
    type: "website",
    siteName: siteConfig.companyName,
    // og:image falls back to app/opengraph-image.tsx; the homepage names the
    // static /share-card.png explicitly (see app/page.tsx).
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: { index: true, follow: true },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  /**
   * Search-engine ownership verification via meta tag — the alternative to
   * the DNS record method, for when DNS is slow or awkward to reach.
   *
   * Emits nothing unless the env var is set, so an unconfigured deploy stays
   * clean. NOTE: these are the HTML-tag tokens, which are NOT the same
   * strings as the DNS TXT/CNAME values. Copy them from the "HTML tag"
   * option in Search Console / Bing Webmaster Tools, not from the DNS one.
   */
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } }
      : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${spaceMono.variable} ${instrumentSerif.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        <OrganizationJsonLd />
        <ScrollManager />
        <AppShell>{children}</AppShell>
        <VercelAnalytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
