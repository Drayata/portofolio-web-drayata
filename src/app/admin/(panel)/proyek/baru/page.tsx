import type { Metadata } from "next";
import { ProjectEditor } from "@/components/admin/project-editor";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects } from "@/lib/content";
import { categoriesOf } from "@/lib/project-filter";
import type { Project } from "@/types/portfolio";

export const metadata: Metadata = { title: "Tambah proyek" };

const BLANK: Project = {
  slug: "", title: "", shortTitle: "", summary: "", role: "", stack: [], category: "", year: "", status: "", preview: "marketplace", imageUrl: "", extraImages: [],
  liveUrl: null, sourceUrl: null, context: "", objective: "", responsibilities: [], constraints: [], approach: [], features: [],
  decisions: [], reflection: "", outcome: "", gallery: [],
};

export default async function NewProjectPage() {
  await requireAdmin();
  return <ProjectEditor project={BLANK} id={null} categories={categoriesOf(await getAdminProjects()).map(({ name }) => name)} />;
}
