import { ArrowRight, ArrowUpRight, GitBranch } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { projectStatus } from "@/lib/utils";
import type { ProjectSummary } from "@/lib/project-filter";
import { ProjectVisual } from "./project-visual";

/** `compact` is the smaller card on /projects, where the page title sits directly above the cards. */
export function ProjectCard({ project, compact }: { project: ProjectSummary; compact?: boolean }) {
  const Title = compact ? "h2" : "h3";
  const meta = [project.role, project.stack.join(", ")].filter(Boolean).map((text) => `${text}.`).join(" ");
  return (
    <article className="project-card">
      <div className="project-card-visual">
        {project.imageUrl ? <Image src={project.imageUrl} alt="" fill sizes={compact ? "(max-width: 767px) 100vw, 600px" : "(max-width: 1240px) 100vw, 1216px"} /> : <ProjectVisual type={project.preview} />}
      </div>
      <div className="project-card-body">
        <div>
          <p className="project-status">{[project.category, projectStatus(project)].filter(Boolean).join(" · ")}</p>
          <Title>{project.title}</Title>
        </div>
        <div>
          <p className="project-summary">{project.summary}</p>
          <p className="project-stack">{meta}</p>
          <div className="actions">
            <Link href={`/projects/${project.slug}`} className="button button-primary project-card-link" aria-label={`View case study: ${project.title}`}>
              View case study <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noreferrer" className="button button-secondary" aria-label={`Live website: ${project.title}`}>Live website <ArrowUpRight size={16} aria-hidden="true" /></a> : null}
            {project.sourceUrl ? <a href={project.sourceUrl} target="_blank" rel="noreferrer" className="button button-quiet" aria-label={`Source: ${project.title}`}><GitBranch size={16} aria-hidden="true" /> Source</a> : null}
          </div>
        </div>
      </div>
    </article>
  );
}
