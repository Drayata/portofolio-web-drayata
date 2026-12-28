"use client";

import { ChevronDown, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { categoriesOf, filterProjects, technologiesOf, type ProjectSummary } from "@/lib/project-filter";
import { ProjectCard } from "./project-card";

const plural = (count: number) => `${count} ${count === 1 ? "project" : "projects"}`;

/** Filters live in the address, so a filtered list can be shared and is still there after opening a project. */
export function ProjectBrowser({ projects }: { projects: readonly ProjectSummary[] }) {
  return <ProjectList projects={projects} search={useSearchParams().toString()} />;
}

/** Also rendered without filters as the static page, until the browser has read the address. */
export function ProjectList({ projects, search = "" }: { projects: readonly ProjectSummary[]; search?: string }) {
  const params = new URLSearchParams(search);
  const categories = categoriesOf(projects);
  const technologies = technologiesOf(projects);
  // A value that no project uses, for example from an old link, counts as no filter.
  const known = (key: string, names: string[]) => names.find((name) => name.toLowerCase() === params.get(key)?.toLowerCase()) ?? "";
  const query = params.get("q") ?? "";
  const category = known("category", categories.map(({ name }) => name));
  const technology = known("technology", technologies);
  const shown = filterProjects(projects, { query, category, technology });
  const filtered = Boolean(query.trim() || category || technology);

  // The address updates a moment after a keystroke, so the field keeps its own text and only follows changes made elsewhere.
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current && input.current !== document.activeElement) input.current.value = query;
  }, [query]);

  function set(key: string, value: string) {
    const next = new URLSearchParams(location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    history.replaceState(null, "", next.size ? `?${next}` : location.pathname);
  }
  function clear() {
    history.replaceState(null, "", location.pathname);
    if (!input.current) return;
    input.current.value = "";
    input.current.focus();
  }

  return (
    <>
      <form className="project-filters" role="search" aria-label="Projects" onSubmit={(event) => event.preventDefault()}>
        <label className="filter-field filter-search">
          <span className="sr-only">Search projects</span>
          <Search size={18} aria-hidden="true" />
          <input ref={input} type="search" placeholder="Name, role or technology" defaultValue={query} maxLength={100} autoComplete="off" onChange={(event) => set("q", event.target.value)} />
        </label>
        {technologies.length ? (
          <label className="filter-field filter-select">
            <span className="sr-only">Technology</span>
            <select value={technology} onChange={(event) => set("technology", event.target.value)}>
              <option value="">All technologies</option>
              {technologies.map((name) => <option key={name}>{name}</option>)}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </label>
        ) : null}
        {categories.length ? (
          <div className="filter-categories" role="group" aria-label="Category">
            {[{ name: "", count: projects.length }, ...categories].map(({ name, count }) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => set("category", name)}>{name || "All"} <span>{count}</span></button>
            ))}
          </div>
        ) : null}
      </form>
      <div className="filter-result">
        <p role="status">{shown.length ? (filtered ? `Showing ${shown.length} of ${plural(projects.length)}` : plural(projects.length)) : "No projects match these filters."}</p>
        {filtered ? <button type="button" className="text-link" onClick={clear}>Clear filters</button> : null}
      </div>
      <ul className="project-grid">
        {shown.map((project) => <li key={project.slug}><ProjectCard project={project} compact /></li>)}
      </ul>
    </>
  );
}
