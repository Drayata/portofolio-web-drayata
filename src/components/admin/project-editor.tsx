"use client";

import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, GitBranch, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { deleteProject, saveProject } from "@/app/admin/(panel)/actions";
import { capitalize, hasCaseStudy, hasProjectLink, isWebUrl } from "@/lib/completeness";
import { MAX_PROJECT_IMAGES } from "@/lib/images";
import { projectStatus, slugify } from "@/lib/utils";
import type { Project } from "@/types/portfolio";
import { ConfirmDialog } from "./confirm-dialog";
import { Chips, Field, ListEditor, SaveStatus } from "./fields";
import { ProjectImages } from "./project-images";
import { ProjectThumb } from "./project-thumb";
import { PageHead } from "./ui";
import { UnsavedGuard } from "./unsaved-guard";
import { attempt, useDraft } from "./use-draft";

const PREVIEWS: Record<Project["preview"], string> = { marketplace: "Marketplace", database: "Database", focus: "Aplikasi fokus" };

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

type ListProps<Item> = { noun: string; value: Item[]; onChange: (value: Item[]) => void };

function Lines({ noun, value, onChange }: ListProps<string>) {
  return (
    <ListEditor items={value} onChange={onChange} noun={noun} blank={() => ""} className="lines">
      {(item, set, tools, index) => <div className="line"><input className="in" aria-label={`${capitalize(noun)} ${index + 1}`} value={item} onChange={(event) => set(event.target.value)} />{tools}</div>}
    </ListEditor>
  );
}

/** Title and text pairs. `textKey` is the only difference between the steps, decisions and flows. */
function Blocks<Key extends "body" | "caption", Item extends { title: string } & Record<Key, string>>({ noun, value, onChange, textKey, textLabel, blank }: ListProps<Item> & { textKey: Key; textLabel: string; blank: Item }) {
  return (
    <ListEditor items={value} onChange={onChange} noun={noun} blank={() => blank}>
      {(item, set, tools, index) => (
        <div className="item">
          <div className="item-head"><b>{capitalize(noun)} {index + 1}</b>{tools}</div>
          <Field label="Judul" value={item.title} onChange={(title) => set({ ...item, title })} />
          <Field label={textLabel} value={item[textKey]} rows={3} onChange={(text) => set({ ...item, [textKey]: text })} />
        </div>
      )}
    </ListEditor>
  );
}

const linkHint = (url: string | null, shown: boolean) => (!url ? "Kosong, tombol disembunyikan." : shown ? "Valid, tombol akan tampil." : "Belum valid. Awali dengan https://");

type ProjectEditorProps = { project: Project; id: string | null; published?: boolean; slugLocked?: boolean; categories: readonly string[] };

export function ProjectEditor({ project: source, id, published, slugLocked, categories }: ProjectEditorProps) {
  const router = useRouter();
  const { draft: project, change, reset, save, dirty, saving } = useDraft(source, id ?? "baru");
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const bind = <Key extends keyof Project>(key: Key) => ({ value: project[key], onChange: (value: Project[Key]) => change({ [key]: value } as Partial<Project>) });

  const images = [project.imageUrl ?? "", ...(project.extraImages ?? [])].filter(Boolean);
  const live = isWebUrl(project.liveUrl);
  const sourceCode = isWebUrl(project.sourceUrl);
  const length = project.summary.length;
  const checks = [
    { name: "Ringkasan", ok: length >= 40 && length <= 140, state: length > 140 ? "terlalu panjang" : length < 40 ? "terlalu pendek" : "pas" },
    { name: "Stack", ok: project.stack.length > 0, state: `${project.stack.length} teknologi` },
    { name: "Kategori", ok: Boolean(project.category.trim()), state: project.category.trim() || "belum diisi" },
    { name: "Studi kasus", ok: hasCaseStudy(project), state: hasCaseStudy(project) ? "lengkap" : "ada yang kosong" },
    { name: "Demo atau source", ok: hasProjectLink(project), state: hasProjectLink(project) ? "ada" : "belum ada" },
    { name: "Gambar", ok: images.length > 0, state: images.length ? `${images.length} dari ${MAX_PROJECT_IMAGES}` : "memakai ilustrasi" },
  ];

  function changeTitle(title: string) {
    // The address follows the title until it is edited by hand. Existing projects keep theirs.
    const follows = !id && project.slug === slugify(project.title);
    change(follows ? { title, slug: slugify(title) } : { title });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    save(
      (values) => saveProject(id, values),
      id ? "Perubahan disimpan" : "Disimpan sebagai draf. Nyalakan sakelarnya di daftar proyek untuk menampilkannya.",
      (saved) => { if (!id) router.replace(`/admin/proyek/${saved.id}`); },
    );
  }
  async function remove() {
    if (!id) return;
    setDeleting(true);
    const done = await attempt(() => deleteProject(id), `${source.title} dihapus`);
    setDeleting(false);
    setAsking(false);
    if (done) router.replace("/admin/proyek");
  }

  return (
    <form onSubmit={submit} noValidate>
      <PageHead
        title={project.title || (id ? "Tanpa judul" : "Proyek baru")}
        back={<Link className="mu back" href="/admin/proyek"><ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />Semua proyek</Link>}
      >
        <div className="row"><button type="button" className="btn" disabled={!dirty || saving} onClick={reset}>Batalkan</button><button type="submit" className="btn ink" disabled={saving}>Simpan perubahan</button></div>
      </PageHead>
      <div className="g start">
        <div className="c7 stack">
          <Section title="Dasar" hint="Yang terlihat di kartu proyek" open>
            <div className="two">
              <Field label="Judul" value={project.title} onChange={changeTitle} />
              <Field label="Judul pendek" {...bind("shortTitle")} hint="Dipakai di label orbit." />
            </div>
            <Field label="Alamat halaman" {...bind("slug")} readOnly={slugLocked} hint={slugLocked ? `/projects/${project.slug}. Terkunci karena proyek ini pernah tampil.` : `/projects/${project.slug}. Terkunci setelah proyek pertama kali tampil.`} />
            <Field label="Ringkasan" {...bind("summary")} rows={3} hint={`${length} karakter. Satu kalimat paling enak dibaca.`} />
            <div className="two">
              <Field label="Peran" {...bind("role")} />
              <Field label="Status" {...bind("status")} />
            </div>
            <div className="two">
              <Field label="Kategori" {...bind("category")} suggestions={categories} placeholder="Web app" hint="Dipakai untuk menyaring di halaman Projects." />
              <Field label="Tahun" {...bind("year")} hint="Boleh tahun atau keterangan, misalnya “In development”." />
            </div>
            <div className="f"><span className="lb">Stack</span><Chips label="Stack" boxed items={project.stack} onChange={(stack) => change({ stack })} /></div>
          </Section>
          <Section title="Tautan dan gambar" hint="Tombol hanya muncul di situs kalau tautannya valid" open>
            <div className="two">
              <Field label="Demo" type="url" placeholder="https://" value={project.liveUrl ?? ""} onChange={(value) => change({ liveUrl: value || null })} hint={linkHint(project.liveUrl, live)} />
              <Field label="Source code" type="url" placeholder="https://github.com/drayata/…" value={project.sourceUrl ?? ""} onChange={(value) => change({ sourceUrl: value || null })} hint={linkHint(project.sourceUrl, sourceCode)} />
            </div>
            <label className="f">
              <span className="lb">Ilustrasi</span>
              <span className="select"><select className="in" value={project.preview} onChange={(event) => change({ preview: event.target.value as Project["preview"] })}>
                {Object.entries(PREVIEWS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select><ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" /></span>
              <small>Tampil selama belum ada gambar.</small>
            </label>
            <div className="f">
              <span className="lb">Gambar proyek</span>
              <small>Maksimal {MAX_PROJECT_IMAGES}. Gambar pertama jadi sampul di kartu; semuanya tampil di halaman studi kasus.</small>
              <ProjectImages images={images} onChange={([imageUrl = "", ...extraImages]) => change({ imageUrl, extraImages })} />
            </div>
          </Section>
          <Section title="Studi kasus" hint="Konteks, tujuan, hasil, dan refleksi">
            <Field label="Konteks" {...bind("context")} rows={5} />
            <Field label="Tujuan" {...bind("objective")} rows={4} />
            <Field label="Hasil" {...bind("outcome")} rows={4} />
            <Field label="Refleksi" {...bind("reflection")} rows={4} />
          </Section>
          <Section title="Tanggung jawab" hint={`${project.responsibilities.length} poin`}><Lines noun="poin" {...bind("responsibilities")} /></Section>
          <Section title="Batasan" hint={`${project.constraints.length} poin`}><Lines noun="batasan" {...bind("constraints")} /></Section>
          <Section title="Pendekatan" hint={`${project.approach.length} langkah`}><Blocks noun="langkah" {...bind("approach")} textKey="body" textLabel="Penjelasan" blank={{ title: "", body: "" }} /></Section>
          <Section title="Fitur" hint={`${project.features.length} fitur`}><Lines noun="fitur" {...bind("features")} /></Section>
          <Section title="Keputusan" hint={`${project.decisions.length} keputusan`}><Blocks noun="keputusan" {...bind("decisions")} textKey="body" textLabel="Alasan" blank={{ title: "", body: "" }} /></Section>
          <Section title="Alur utama" hint={`${project.gallery.length} alur`}><Blocks noun="alur" {...bind("gallery")} textKey="caption" textLabel="Keterangan" blank={{ title: "", caption: "" }} /></Section>
          {id ? <button type="button" className="btn danger add-row" onClick={() => setAsking(true)}>Hapus proyek</button> : null}
        </div>
        <aside className="c5" aria-label="Pratinjau">
          <div className="ch preview-head"><h2>Pratinjau kartu</h2><SaveStatus dirty={dirty} saving={saving} clean={id ? "Tersimpan" : "Belum diisi"} /></div>
          <article className="card preview">
            <ProjectThumb project={project} />
            <div>
              <p className="mu sm">{[project.category, projectStatus(project)].filter(Boolean).join(" · ")}</p>
              <h3>{project.title || "Judul proyek"}</h3>
              <p className="summary">{project.summary || "Ringkasan singkat muncul di sini."}</p>
              <p className="mu meta">{[project.role, project.stack.join(", ")].filter(Boolean).map((text) => `${text}.`).join(" ")}</p>
              <div className="row" aria-hidden="true">
                <span className="btn ink">View case study <ArrowRight size={16} strokeWidth={1.8} /></span>
                {live ? <span className="btn">Live website <ArrowUpRight size={16} strokeWidth={1.8} /></span> : null}
                {sourceCode ? <span className="btn flat"><GitBranch size={16} strokeWidth={1.8} />Source</span> : null}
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
      <UnsavedGuard dirty={dirty} />
      <ConfirmDialog
        open={asking}
        title={`Hapus ${source.title}?`}
        body={published ? "Halamannya hilang dari situs, termasuk gambar dan studi kasusnya. Ini tidak bisa dibatalkan." : "Draf ini hilang beserta gambarnya. Ini tidak bisa dibatalkan."}
        confirmLabel="Hapus proyek"
        pending={deleting}
        onConfirm={remove}
        onClose={() => setAsking(false)}
      />
    </form>
  );
}
