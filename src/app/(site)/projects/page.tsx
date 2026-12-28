import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectBrowser, ProjectList } from "@/components/projects/project-browser";
import { getProfile, getProjects, getSeo } from "@/lib/content";
import type { ProjectSummary } from "@/lib/project-filter";

const title = "Projects";

export async function generateMetadata(): Promise<Metadata> {
  const [profile, seo] = await Promise.all([getProfile(), getSeo()]);
  const description = `All projects and case studies by ${profile.name} (Drayata), ${profile.role} from Indonesia. Search them or filter by category and technology.`;
  return {
    title,
    description,
    alternates: { canonical: "/projects" },
    openGraph: { siteName: seo.siteName, title, description, url: "/projects", images: [seo.imageUrl] },
    twitter: { card: "summary_large_image", title, description, images: [seo.imageUrl] },
  };
}

export default async function ProjectsPage() {
  const [profile, projects, seo] = await Promise.all([getProfile(), getProjects(), getSeo()]);
  // Case study texts stay on the server: the browser only gets what the cards show.
  const summaries = projects.map(({ slug, title, shortTitle, summary, role, stack, category, year, status, preview, imageUrl, liveUrl, sourceUrl }): ProjectSummary => (
    { slug, title, shortTitle, summary, role, stack, category, year, status, preview, imageUrl, liveUrl, sourceUrl }
  ));
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: `${seo.url}/projects`,
    name: `${title} — ${profile.name}`,
    author: { "@id": `${seo.url}/#person` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map(({ slug, title: name }, index) => ({ "@type": "ListItem", position: index + 1, name, url: `${seo.url}/projects/${slug}` })),
    },
  };

  return (
    <main id="main-content" className="container page">
      <header className="page-intro">
        <h1 className="page-title">Projects, <em>from idea to code.</em></h1>
        <p>Everything I’ve published so far. Open one to read the full case study.</p>
      </header>
      {projects.length ? <Suspense fallback={<ProjectList projects={summaries} />}><ProjectBrowser projects={summaries} /></Suspense> : <p className="muted">No projects published yet.</p>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    </main>
  );
}
