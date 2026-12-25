import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, GitBranch, TriangleAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { hasCaseStudy, hasProjectLink, isWebUrl } from "@/lib/completeness";
import { projectStatus } from "@/lib/utils";
import type { Project } from "@/types/portfolio";
import { ProjectThumb } from "./project-thumb";
import { Field, PageHead } from "./ui";

export const PREVIEWS: Record<Project["preview"], string> = { marketplace: "Marketplace", database: "Database", focus: "Aplikasi fokus" };

function Section({ title, hint, open, children }: { title: string; hint: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="card acc" open={open}>
      <summary>
        <span><span className="h2">{title}</span><br /><span className="mu sm">{hint}</span></span>
        <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

function Lines({ label, items }: { label: string; items: readonly string[] }) {
  if (!items.length) return <p className="mu sm">Belum ada isi.</p>;
  return <ol className="stack">{items.map((item, index) => <li key={index}><input className="in" aria-label={`${label} ${index + 1}`} value={item} readOnly /></li>)}</ol>;
}

function Blocks({ label, bodyLabel, items }: { label: string; bodyLabel: string; items: ReadonlyArray<{ title: string; body: string }> }) {
  if (!items.length) return <p className="mu sm">Belum ada isi.</p>;
  return (
    <ol className="stack">
      {items.map((item, index) => (
        <li key={index} className="item"><Field label={`${label} ${index + 1}`} value={item.title} /><Field label={bodyLabel} value={item.body} rows={3} /></li>
      ))}
    </ol>
  );
}

const linkHint = (url: string | null, shown: boolean) => (!url ? "Kosong, tombol disembunyikan." : shown ? "Valid, tombol akan tampil." : "Belum valid. Awali dengan https://");

export function ProjectEditor({ project, isNew }: { project: Project; isNew?: boolean }) {
  const live = isWebUrl(project.liveUrl);
  const source = isWebUrl(project.sourceUrl);
  const length = project.summary.length;
  const checks = [
    { name: "Ringkasan", ok: length >= 40 && length <= 140, state: length > 140 ? "terlalu panjang" : length < 40 ? "terlalu pendek" : "pas" },
    { name: "Stack", ok: project.stack.length > 0, state: `${project.stack.length} teknologi` },
    { name: "Studi kasus", ok: hasCaseStudy(project), state: hasCaseStudy(project) ? "lengkap" : "ada yang kosong" },
    { name: "Demo atau source", ok: hasProjectLink(project), state: hasProjectLink(project) ? "ada" : "belum ada" },
    { name: "Tangkapan layar", ok: Boolean(project.imageUrl), state: project.imageUrl ? "ada" : "memakai ilustrasi" },
  ];

  return (
    <>
      <PageHead
        title={isNew ? "Proyek baru" : project.title || "Tanpa judul"}
        back={<Link className="mu back" href="/admin/proyek"><ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />Semua proyek</Link>}
      >
        <div className="row"><button type="button" className="btn" disabled>Batalkan</button><button type="button" className="btn ink" disabled>Simpan perubahan</button></div>
      </PageHead>
      <div className="g start">
        <div className="c7 stack">
          <Section title="Dasar" hint="Yang terlihat di kartu proyek" open>
            <div className="two">
              <Field label="Judul" value={project.title} />
              <Field label="Judul pendek" value={project.shortTitle} hint="Dipakai di label orbit." />
            </div>
            <Field label="Alamat halaman" value={project.slug} hint={`/projects/${project.slug}`} />
            <Field label="Ringkasan" value={project.summary} rows={3} hint={`${length} karakter. Satu kalimat paling enak dibaca.`} />
            <div className="two">
              <Field label="Peran" value={project.role} />
              <Field label="Status" value={project.status} />
            </div>
            <Field label="Tahun" value={project.year} hint="Boleh tahun atau keterangan, misalnya “In development”." />
            <div className="f">
              <span className="lb">Stack</span>
              <div className="in">{project.stack.map((item) => <span key={item} className="chip big">{item}</span>)}</div>
            </div>
          </Section>
          <Section title="Tautan dan gambar" hint="Tombol hanya muncul di situs kalau tautannya valid" open>
            <div className="two">
              <Field label="Demo" type="url" placeholder="https://" value={project.liveUrl ?? ""} hint={linkHint(project.liveUrl, live)} />
              <Field label="Source code" type="url" placeholder="https://github.com/drayata/…" value={project.sourceUrl ?? ""} hint={linkHint(project.sourceUrl, source)} />
            </div>
            <Field label="Ilustrasi" value={PREVIEWS[project.preview]} />
            <div className="f">
              <span className="lb">Tangkapan layar</span>
              <div className="drop">{project.imageUrl ? <Image src={project.imageUrl} alt="Gambar proyek saat ini" fill sizes="700px" /> : "Belum ada gambar"}</div>
              <small>Selama kosong, kartu memakai ilustrasi yang sudah ada.</small>
            </div>
          </Section>
          <Section title="Studi kasus" hint="Konteks, tujuan, hasil, dan refleksi">
            <Field label="Konteks" value={project.context} rows={5} />
            <Field label="Tujuan" value={project.objective} rows={4} />
            <Field label="Hasil" value={project.outcome} rows={4} />
            <Field label="Refleksi" value={project.reflection} rows={4} />
          </Section>
          <Section title="Tanggung jawab" hint={`${project.responsibilities.length} poin`}><Lines label="Tanggung jawab" items={project.responsibilities} /></Section>
          <Section title="Batasan" hint={`${project.constraints.length} poin`}><Lines label="Batasan" items={project.constraints} /></Section>
          <Section title="Pendekatan" hint={`${project.approach.length} langkah`}><Blocks label="Langkah" bodyLabel="Penjelasan" items={project.approach} /></Section>
          <Section title="Fitur" hint={`${project.features.length} fitur`}><Lines label="Fitur" items={project.features} /></Section>
          <Section title="Keputusan" hint={`${project.decisions.length} keputusan`}><Blocks label="Keputusan" bodyLabel="Alasan" items={project.decisions} /></Section>
          <Section title="Alur utama" hint={`${project.gallery.length} alur`}><Blocks label="Alur" bodyLabel="Keterangan" items={project.gallery.map(({ title, caption }) => ({ title, body: caption }))} /></Section>
        </div>
        <aside className="c5" aria-label="Pratinjau">
          <div className="ch preview-head"><h2>Pratinjau kartu</h2><span className={`chip ${isNew ? "" : "ok"}`}>{isNew ? "Belum diisi" : "Tersimpan"}</span></div>
          <article className="card preview">
            <ProjectThumb project={project} />
            <div>
              <p className="mu sm">{projectStatus(project)}</p>
              <h3>{project.title || "Judul proyek"}</h3>
              <p className="summary">{project.summary || "Ringkasan singkat muncul di sini."}</p>
              <p className="mu meta">{[project.role, project.stack.join(", ")].filter(Boolean).map((text) => `${text}.`).join(" ")}</p>
              <div className="row" aria-hidden="true">
                <span className="btn ink">View case study <ArrowRight size={16} strokeWidth={1.8} /></span>
                {live ? <span className="btn">Live website <ArrowUpRight size={16} strokeWidth={1.8} /></span> : null}
                {source ? <span className="btn flat"><GitBranch size={16} strokeWidth={1.8} />Source</span> : null}
              </div>
            </div>
          </article>
          <ul className="card g1" style={{ marginTop: 16 }}>
            {checks.map(({ name, ok, state }) => (
              <li key={name} className="li tight">
                {ok ? <Check className="good" size={17} strokeWidth={1.8} aria-hidden="true" /> : <TriangleAlert className="warn" size={17} strokeWidth={1.8} aria-hidden="true" />}
                <span className="gx">{name}</span><span className="mu sm">{state}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
