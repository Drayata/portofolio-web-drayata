import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { profile, seo, socialLinks } from "@/data/portfolio";
import { publicLinks } from "@/lib/utils";
import "./globals.css";

const inter = localFont({ variable: "--font-inter", src: "../fonts/inter-latin.woff2", weight: "400 600" });
const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    { path: "../fonts/newsreader-latin.woff2", weight: "500", style: "normal" },
    { path: "../fonts/newsreader-italic-latin.woff2", weight: "400", style: "italic" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(seo.url),
  title: { default: seo.title, template: `%s — ${profile.name}` },
  description: seo.description,
  keywords: [...seo.keywords],
  authors: [{ name: profile.name, url: seo.url }],
  creator: profile.name,
  applicationName: seo.siteName,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    url: "/",
    siteName: seo.siteName,
    title: seo.title,
    description: seo.description,
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: `${profile.name} — ${profile.role}` }],
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: ["/opengraph-image.png"] },
  icons: {
    icon: [
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { colorScheme: "light", themeColor: "#fafafa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const sameAs = publicLinks(socialLinks).map(({ href }) => href);
  const personData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${seo.url}/#person`,
    name: profile.name,
    alternateName: [seo.siteName, "Indra Surya"],
    url: `${seo.url}/`,
    email: `mailto:${profile.email}`,
    jobTitle: profile.role,
    description: seo.description,
    knowsAbout: ["Web Development", "Frontend Development", "Next.js", "React", "TypeScript"],
    address: { "@type": "PostalAddress", addressCountry: "ID" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Universitas Jenderal Soedirman" },
    sameAs,
  };

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${newsreader.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personData).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
