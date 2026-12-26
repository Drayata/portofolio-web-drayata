import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getProfile, getSeo } from "@/lib/content";
import { DEFAULT_SHARE_IMAGE } from "@/lib/images";

const inter = localFont({ variable: "--font-inter", src: "../fonts/inter-latin.woff2", weight: "400 600" });
const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    { path: "../fonts/newsreader-latin.woff2", weight: "500", style: "normal" },
    { path: "../fonts/newsreader-italic-latin.woff2", weight: "400", style: "italic" },
  ],
});

const DEFAULT_IMAGE = { url: DEFAULT_SHARE_IMAGE, type: "image/png", width: 1200, height: 630, alt: "Indra Surya Adinata, web developer. Builds for the web." };

export async function generateMetadata(): Promise<Metadata> {
  const [profile, seo] = await Promise.all([getProfile(), getSeo()]);
  return {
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
      images: [seo.imageUrl === DEFAULT_SHARE_IMAGE ? DEFAULT_IMAGE : { url: seo.imageUrl, alt: seo.title }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [seo.imageUrl] },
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
}

export const viewport: Viewport = { colorScheme: "light", themeColor: "#fafafa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${newsreader.variable}`}>
      <body>{children}</body>
    </html>
  );
}
