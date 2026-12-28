import Image from "next/image";
import { ProjectVisual } from "@/components/projects/project-visual";
import type { Project } from "@/types/portfolio";

export function ProjectThumb({ project }: { project: Pick<Project, "imageUrl" | "preview"> }) {
  return (
    <div className="thumb">
      {project.imageUrl ? <Image src={project.imageUrl} alt="" fill unoptimized /> : <ProjectVisual type={project.preview} />}
    </div>
  );
}
