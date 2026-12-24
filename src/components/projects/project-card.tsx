import { ArrowRight, ArrowUpRight, GitBranch } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { projectStatus } from "@/lib/utils";
import type { Project } from "@/types/portfolio";
import { ProjectVisual } from "./project-visual";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <div className="project-card-visual">
        {project.imageUrl ? <Image src={project.imageUrl} alt="" fill sizes="(max-width: 1240px) 100vw, 1216px" /> : <ProjectVisual type={project.preview} />}
      </div>
      <div className="project-card-body">
        <div>
          <p className="project-status">{projectStatus(project)}</p>
          <h3>{project.title}</h3>
        </div>
        <div>
          <p className="project-summary">{project.summary}</p>
          <p className="project-stack">{project.role}. {project.stack.join(", ")}.</p>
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
