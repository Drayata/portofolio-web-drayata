import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { getProjects } from "@/lib/content";
import { ProjectCard } from "@/components/projects/project-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

/** The first ones in the order set in the admin. The rest are on /projects. */
const FEATURED = 5;

export async function Work() {
  const projects = await getProjects();
  return (
    <section id="work" className="container work-section" aria-labelledby="work-heading">
      <SectionHeading id="work-heading" title="Projects" description={projects.length ? "Open one to read the full case study." : "No projects published yet."} />
      <div className="project-list">
        {projects.slice(0, FEATURED).map((project) => (
          <Reveal key={project.slug}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
      {projects.length ? <p className="work-more"><Link href="/projects" className="button button-primary">View all projects <ArrowRight size={16} aria-hidden="true" /></Link></p> : null}
    </section>
  );
}
