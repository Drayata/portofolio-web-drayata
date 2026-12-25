import type { MetadataRoute } from "next";
import { getSeo } from "@/lib/content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeo();
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: `${seo.url}/sitemap.xml`, host: seo.url };
}
