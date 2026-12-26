import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/project-editor";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Edit proyek" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const [{ id }, projects] = await Promise.all([params, getAdminProjects()]);
  const project = projects.find((item) => item.id === id);
  if (!project) notFound();
  return <ProjectEditor project={project} id={id} published={project.published} slugLocked={Boolean(project.firstPublishedAt)} />;
}
