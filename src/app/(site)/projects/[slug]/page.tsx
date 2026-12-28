import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight, GitBranch } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectShowcase } from "@/components/projects/project-showcase";
import { ProjectVisual } from "@/components/projects/project-visual";
import { getProfile, getProjects, getSeo } from "@/lib/content";
import { projectStatus } from "@/lib/utils";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const [{ slug }, projects, seo] = await Promise.all([params, getProjects(), getSeo()]);
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  const title = `${project.title} — Case Study`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { siteName: seo.siteName, title, description: project.summary, url: `/projects/${project.slug}`, images: [seo.imageUrl] },
    twitter: { card: "summary_large_image", title, description: project.summary, images: [seo.imageUrl] },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const [{ slug }, profile, projects, seo] = await Promise.all([params, getProfile(), getProjects(), getSeo()]);
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const index = projects.findIndex((item) => item.slug === project.slug);
  const nextProject = projects[(index + 1) % projects.length];
  const images = [project.imageUrl ?? "", ...(project.extraImages ?? [])].filter(Boolean);
  const projectData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    creator: { "@type": "Person", name: profile.name },
    url: `${seo.url}/projects/${project.slug}`,
    keywords: project.stack.join(", "),
  };

  return (
    <main id="main-content">
      <header className="container case-header">
        <Link href="/projects" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> All projects</Link>
        <h1 className="page-title">{project.title}</h1>
        <p>{project.summary}</p>
        {project.liveUrl || project.sourceUrl ? (
          <div className="actions">
            {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noreferrer" className="button button-primary">Live website <ArrowUpRight size={16} aria-hidden="true" /></a> : null}
            {project.sourceUrl ? <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="button button-secondary"><GitBranch size={16} aria-hidden="true" /> View source</a> : null}
          </div>
        ) : null}
      </header>
      {images.length > 1 ? <ProjectShowcase key={project.slug} title={project.title} images={images} /> : null}
      <div className="container">
        {images.length > 1 ? null : (
          <div className="case-visual">
            {images.length ? <Image src={images[0]} alt="" fill sizes="(max-width: 1240px) 100vw, 1240px" preload /> : <ProjectVisual type={project.preview} />}
          </div>
        )}
        <dl className="facts">
          <div><dt>Role</dt><dd>{project.role}</dd></div>
          <div><dt>Status</dt><dd>{projectStatus(project)}</dd></div>
          <div><dt>Core stack</dt><dd>{project.stack.join(", ")}</dd></div>
        </dl>
      </div>

      <div className="container case-content">
        <nav className="case-index" aria-label="On this page">
          <a href="#overview">Overview</a><a href="#approach">Approach</a><a href="#features">Key features</a><a href="#engineering">Engineering</a><a href="#outcome">Outcome</a>
        </nav>
        <article>
          <section id="overview">
            <h2>Context and objective</h2><p className="lead">{project.context}</p><p>{project.objective}</p>
            <div className="case-columns">
              <div><h3>Responsibilities</h3><ul>{project.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul></div>
              <div><h3>Constraints</h3><ul>{project.constraints.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>
          </section>
          <section id="approach">
            <h2>A structured route through the problem</h2>
            <ol className="case-rows">{project.approach.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
          </section>
          <section id="features">
            <h2>Key features</h2>
            <ul className="feature-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            {project.gallery.length ? <><h3 className="case-subheading">Core flows</h3><ul className="case-rows">{project.gallery.map((flow) => <li key={flow.title}><h3>{flow.title}</h3><p>{flow.caption}</p></li>)}</ul></> : null}
          </section>
          <section id="engineering">
            <h2>Decisions with consequences</h2>
            <div className="case-columns">{project.decisions.map((decision) => <div key={decision.title}><h3>{decision.title}</h3><p>{decision.body}</p></div>)}</div>
            <div className="lesson"><h3>What I learned</h3><p>{project.reflection}</p></div>
          </section>
          <section id="outcome">
            <h2>What exists today</h2><p className="lead">{project.outcome}</p>
          </section>
        </article>
      </div>
      <div className="container">
        {nextProject.slug === project.slug ? null : <Link href={`/projects/${nextProject.slug}`} className="next-project"><span><small>Next case study</small>{nextProject.title}</span><ArrowRight aria-hidden="true" /></Link>}
      </div>
      <section className="container case-cta"><p>Want to discuss the thinking behind this work?</p><div className="actions"><Link href="/about#contact" className="button button-primary">Contact me</Link><Link href="/projects" className="button button-secondary">All projects</Link></div></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectData).replace(/</g, "\\u003c") }} />
    </main>
  );
}
