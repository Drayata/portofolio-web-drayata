import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/project-editor";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects } from "@/lib/content";
import { categoriesOf } from "@/lib/project-filter";

export const metadata: Metadata = { title: "Edit proyek" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const [{ id }, projects] = await Promise.all([params, getAdminProjects()]);
  const project = projects.find((item) => item.id === id);
  if (!project) notFound();
  return <ProjectEditor project={project} id={id} categories={categoriesOf(projects).map(({ name }) => name)} published={project.published} slugLocked={Boolean(project.firstPublishedAt)} />;
}
