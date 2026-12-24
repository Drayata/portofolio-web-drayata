import type { Project, SocialLink } from "@/types/portfolio";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

// Skips links that are empty, malformed, or still the USERNAME template.
export function publicLinks(links: readonly SocialLink[]) {
  return links.flatMap(({ label, href }) => (href && URL.canParse(href) && !href.includes("USERNAME") ? [{ label, href }] : []));
}

// Many projects repeat the status in `year`; show it only when it adds something.
export function projectStatus({ status, year }: Pick<Project, "status" | "year">) {
  return !year || status.toLowerCase().includes(year.toLowerCase()) ? status : `${status}, ${year}`;
}
