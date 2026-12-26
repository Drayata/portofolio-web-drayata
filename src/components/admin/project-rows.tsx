"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { setProjectPublished } from "@/app/admin/(panel)/actions";
import { hasProjectLink } from "@/lib/completeness";
import { formatNumber } from "@/lib/format";
import type { AdminProject } from "@/types/portfolio";
import { OrderButtons } from "./fields";
import { ProjectThumb } from "./project-thumb";
import { Switch } from "./switch";
import { useOrder } from "./use-order";

type ProjectRowsProps = {
  projects: AdminProject[];
  filter: "semua" | "tampil" | "draf";
  /** Page views per project id, or null when they could not be read. */
  views: Record<string, number> | null;
};

export function ProjectRows({ projects, filter, views }: ProjectRowsProps) {
  const [ordered, swap] = useOrder("projects", projects, "Urutan proyek diperbarui");
  const rows = ordered.filter(({ published }) => filter === "semua" || published === (filter === "tampil"));
  return (
    <ol className="stack">
      {rows.map((project, index) => (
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
              <p><b>{views ? formatNumber(views[project.id] ?? 0) : "–"}</b><span className="mu sm">dibuka, 30 hari</span></p>
              <span className="row sm">
                <Switch
                  checked={project.published}
                  label={`Tampilkan ${project.title}`}
                  text={(shown) => (shown ? "Tampil" : "Draf")}
                  action={(published) => setProjectPublished(project.id, published)}
                  on={`${project.title} tampil di situs`}
                  off={`${project.title} disimpan sebagai draf`}
                />
              </span>
            </div>
            <div>
              <span className="row"><OrderButtons name={project.title} index={index} count={rows.length} onMove={(to) => swap(project, rows[to])} /></span>
              <Link className="btn" href={`/admin/proyek/${project.id}`} aria-label={`Edit ${project.title}`}><Pencil size={16} strokeWidth={1.8} aria-hidden="true" />Edit</Link>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
