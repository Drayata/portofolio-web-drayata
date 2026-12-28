import type { MetadataRoute } from "next";
import { getProfile, getSeo } from "@/lib/content";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const [profile, seo] = await Promise.all([getProfile(), getSeo()]);
  return {
    name: `${seo.siteName} — ${profile.name} Portfolio`,
    short_name: seo.siteName,
    description: `Portfolio of ${profile.name} (${seo.siteName}), ${profile.role}.`,
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
