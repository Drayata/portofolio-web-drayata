import Image from "next/image";
import { ProjectVisual } from "@/components/projects/project-visual";
import type { Project } from "@/types/portfolio";

export function ProjectThumb({ project }: { project: Pick<Project, "imageUrl" | "preview"> }) {
  return (
    <div className="thumb">
      {project.imageUrl ? <Image src={project.imageUrl} alt="" fill sizes="(max-width: 680px) 100vw, 560px" /> : <ProjectVisual type={project.preview} />}
    </div>
  );
}
