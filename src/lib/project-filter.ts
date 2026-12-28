import type { Project } from "@/types/portfolio";

/** What a project card shows, and all the browser needs to search. */
export type ProjectSummary = Pick<Project, "slug" | "title" | "shortTitle" | "summary" | "role" | "stack" | "category" | "year" | "status" | "preview" | "imageUrl" | "liveUrl" | "sourceUrl">;

export type ProjectFilter = { query: string; category: string; technology: string };

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Each value once with how often it is used, ignoring case. Categories are typed by hand, so "web app" joins "Web app". */
function tally(values: readonly string[]) {
  const counts = new Map<string, { name: string; count: number }>();
  for (const name of values.filter(Boolean)) {
    const entry = counts.get(name.toLowerCase()) ?? { name, count: 0 };
    entry.count += 1;
    counts.set(name.toLowerCase(), entry);
  }
  return [...counts.values()];
}

export const categoriesOf = (projects: readonly Pick<Project, "category">[]) => tally(projects.map(({ category }) => category));
export const technologiesOf = (projects: readonly Pick<Project, "stack">[]) =>
  tally(projects.flatMap(({ stack }) => stack)).map(({ name }) => name).sort((a, b) => a.localeCompare(b, "en"));

/** Every word of the query must appear somewhere in the project. The order of the projects stays as it was. */
export function filterProjects<Item extends ProjectSummary>(projects: readonly Item[], { query, category, technology }: ProjectFilter) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return projects.filter((project) => {
    const text = [project.title, project.shortTitle, project.summary, project.role, project.category, project.status, project.year, ...project.stack].join("\n").toLowerCase();
    return words.every((word) => text.includes(word)) && (!category || same(project.category, category)) && (!technology || project.stack.some((item) => same(item, technology)));
  });
}
