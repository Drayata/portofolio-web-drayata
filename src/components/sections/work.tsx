import { getProjects } from "@/lib/content";
import { ProjectCard } from "@/components/projects/project-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export async function Work() {
  const projects = await getProjects();
  return (
    <section id="work" className="container work-section" aria-labelledby="work-heading">
      <SectionHeading id="work-heading" title="Projects" description={projects.length ? "Open one to read the full case study." : "No projects published yet."} />
      <div className="project-list">
        {projects.map((project) => (
          <Reveal key={project.slug}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
