import type { MetadataRoute } from "next";
import { getProjects, getSeo } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, seo] = await Promise.all([getProjects(), getSeo()]);
  const staticRoutes = ["", "/projects", "/about", "/certifications"];
  return [
    ...staticRoutes.map((route) => ({ url: `${seo.url}${route}`, changeFrequency: "monthly" as const, priority: route === "" ? 1 : 0.7 })),
    ...projects.map((project) => ({ url: `${seo.url}/projects/${project.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
