import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProjectThumb } from "@/components/admin/project-thumb";
import { PageHead, Segments } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { hasProjectLink } from "@/lib/completeness";
import { getAdminProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Proyek" };

const EMPTY = {
  semua: ["Belum ada proyek.", "Tambahkan proyek pertama untuk mengisi halaman depan."],
  tampil: ["Tidak ada yang tampil.", "Nyalakan sakelar pada sebuah draf untuk menampilkannya di situs."],
  draf: ["Tidak ada draf.", "Matikan sakelar Tampil pada sebuah proyek untuk menyimpannya sebagai draf."],
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  await requireAdmin();
  const [{ status }, projects] = await Promise.all([searchParams, getAdminProjects()]);
  const filter = status === "tampil" || status === "draf" ? status : "semua";
  const visible = projects.filter(({ published }) => published).length;
  const rows = projects.filter(({ published }) => filter === "semua" || published === (filter === "tampil"));

  return (
    <>
      <PageHead title="Proyek," accent="urutan dan isinya.">
        <Link className="btn ink" href="/admin/proyek/baru"><Plus size={17} strokeWidth={1.8} aria-hidden="true" />Tambah proyek</Link>
      </PageHead>
      <div className="bar">
        <Segments
          label="Saring proyek"
          items={[
            { href: "/admin/proyek", label: `Semua ${projects.length}`, active: filter === "semua" },
            { href: "/admin/proyek?status=tampil", label: `Tampil ${visible}`, active: filter === "tampil" },
            { href: "/admin/proyek?status=draf", label: `Draf ${projects.length - visible}`, active: filter === "draf" },
          ]}
        />
        <span className="mu sm">Tiga proyek teratas juga tampil di orbit halaman depan.</span>
      </div>
      {rows.length ? (
        <ol className="stack">
          {rows.map((project) => (
            <li key={project.id} className={`card pr${project.published ? "" : " draft"}`}>
              <ProjectThumb project={project} />
              <div className="prb">
                <div className="row">
                  {project.status ? <span className="chip">{project.status}</span> : null}
                  {hasProjectLink(project) ? null : <span className="chip wa">Belum ada demo atau source</span>}
                </div>
                <h2>{project.title}</h2>
                <p>{project.summary}</p>
                <p className="mu sm">{project.stack.join(", ")}</p>
              </div>
              <div className="prs">
                <div>
                  <p><b>–</b><span className="mu sm">dibuka, 30 hari</span></p>
                  <span className="row sm">
                    {project.published ? "Tampil" : "Draf"}
                    <button type="button" className="sw" role="switch" aria-checked={project.published} aria-label={`Tampilkan ${project.title}`} disabled />
                  </span>
                </div>
                <div>
                  <span className="row">
                    <button type="button" className="icb" aria-label={`Naikkan ${project.title}`} disabled><ArrowUp size={18} strokeWidth={1.8} aria-hidden="true" /></button>
                    <button type="button" className="icb" aria-label={`Turunkan ${project.title}`} disabled><ArrowDown size={18} strokeWidth={1.8} aria-hidden="true" /></button>
                  </span>
                  <Link className="btn" href={`/admin/proyek/${project.id}`} aria-label={`Edit ${project.title}`}><Pencil size={16} strokeWidth={1.8} aria-hidden="true" />Edit</Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : <div className="card blank"><p>{EMPTY[filter][0]}</p><p className="mu">{EMPTY[filter][1]}</p></div>}
    </>
  );
}
