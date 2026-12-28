"use client";

import { ArrowUpRight, ChevronDown, Type } from "lucide-react";
import type { ReactNode } from "react";
import { saveIdentity, saveLinks, saveSeo, saveSkills } from "@/app/admin/(panel)/actions";
import { SKILL_TYPOS } from "@/lib/completeness";
import { DEFAULT_SHARE_IMAGE } from "@/lib/images";
import { checkLink } from "@/lib/utils";
import type { Profile, Seo, SkillGroup, SocialLink, TimelineItem, WithId } from "@/types/portfolio";
import { Chips, Field, ListEditor, moveItem, OrderButtons, SaveStatus } from "./fields";
import { ImageField } from "./image-field";
import { CardHead, PageHead, Segments } from "./ui";
import { UnsavedGuard } from "./unsaved-guard";
import { useDraft } from "./use-draft";

export const PROFILE_TABS = { tautan: "Tautan", identitas: "Identitas", skill: "Skill dan timeline", seo: "SEO" };
export type ProfileTab = keyof typeof PROFILE_TABS;
const SAVED = "Perubahan disimpan";

/** Page heading, tabs and save button around one tab. Each tab is its own form. */
function TabForm({ tab, dirty, saving, onSave, children }: { tab: ProfileTab; dirty: boolean; saving: boolean; onSave: () => void; children: ReactNode }) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(); }} noValidate>
      <PageHead title="Profil dan situs," accent="yang orang lihat dulu.">
        <div className="row"><SaveStatus dirty={dirty} saving={saving} /><button type="submit" className="btn ink" disabled={saving}>Simpan perubahan</button></div>
      </PageHead>
      <div className="bar">
        <Segments label="Bagian profil" items={(Object.keys(PROFILE_TABS) as ProfileTab[]).map((key) => ({ href: `/admin/profil?tab=${key}`, label: PROFILE_TABS[key], active: key === tab }))} />
      </div>
      <div className="g start">{children}</div>
      <UnsavedGuard dirty={dirty} />
    </form>
  );
}

export function LinksForm({ source }: { source: { links: WithId<SocialLink>[]; email: string } }) {
  const { draft, change, save, dirty, saving } = useDraft(source, "tautan");
  const { links, email } = draft;
  const shown = links.filter((link) => checkLink(link).ok);
  return (
    <TabForm tab="tautan" dirty={dirty} saving={saving} onSave={() => save(saveLinks, SAVED)}>
      <section className="card c7" aria-label="Tautan sosial">
        <CardHead title="Tautan sosial"><span className="mu sm">{shown.length} dari {links.length} tampil di situs</span></CardHead>
        <ul className="links">
          {links.map((link, index) => {
            const { ok, message } = checkLink(link);
            return (
              <li key={link.id} className="li">
                <div className="gx">
                  <Field label={link.label} type="url" value={link.href ?? ""} onChange={(href) => change({ links: links.map((other) => (other.id === link.id ? { ...link, href: href || null } : other)) })} hint={message} badge={<span className={`chip ${ok ? "ok" : "ba"}`}>{ok ? "Tampil di situs" : "Disembunyikan"}</span>} />
                </div>
                <span className="tools"><OrderButtons name={link.label} index={index} count={links.length} onMove={(to) => change({ links: moveItem(links, index, to) })} /></span>
              </li>
            );
          })}
          <li className="li"><div className="gx"><Field label="Email" type="email" value={email} onChange={(value) => change({ email: value })} /></div></li>
        </ul>
      </section>
      <aside className="card dk c5 contact" aria-label="Pratinjau kontak">
        <p className="mu sm">Pratinjau bagian kontak</p>
        <p lang="en">Have an opportunity or an interesting problem? <em>Let’s talk.</em></p>
        <p className="mu">{email}</p>
        <div className="row">{shown.map(({ id, label }) => <span key={id}>{label} <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" /></span>)}</div>
      </aside>
    </TabForm>
  );
}

export function IdentityForm({ source }: { source: Profile }) {
  const { draft, change, save, dirty, saving } = useDraft(source, "identitas");
  const text = (key: Exclude<keyof Profile, "exploring" | "imageUrl" | "heroImageUrl">) => ({ value: draft[key], onChange: (value: string) => change({ [key]: value }) });
  return (
    <TabForm tab="identitas" dirty={dirty} saving={saving} onSave={() => save(saveIdentity, SAVED)}>
      <section className="card c8 stack" aria-label="Identitas">
        <div className="two"><Field label="Nama" {...text("name")} /><Field label="Peran" {...text("role")} /></div>
        <div className="two"><Field label="Monogram" {...text("monogram")} hint="Tampil di About selama foto kosong." /><Field label="Peran pendukung" {...text("supportingRole")} /></div>
        <Field label="Kalimat setelah nama" {...text("headline")} hint="Tampil miring di judul halaman depan." />
        <Field label="Deskripsi halaman depan" {...text("description")} rows={3} />
        <Field label="Ketersediaan" {...text("availability")} hint="Tampil di halaman depan." />
        <Field label="Kalimat ajakan kontak" {...text("contactText")} rows={3} hint="Tampil di bagian kontak halaman About." />
        <Field label="Tentang saya" {...text("about")} rows={8} />
        <Field label="Pendidikan" {...text("education")} />
        <div className="f"><span className="lb">Sedang dipelajari</span><Chips label="Sedang dipelajari" boxed items={draft.exploring} onChange={(exploring) => change({ exploring })} /></div>
        <div className="two"><Field label="Lokasi" {...text("location")} /><Field label="Zona waktu" {...text("timezone")} /></div>
      </section>
      <aside className="c4 stack" aria-label="Foto">
        <section className="card" aria-label="Foto profil">
          <CardHead title="Foto profil"><span className={`chip ${draft.imageUrl ? "ok" : "wa"}`}>{draft.imageUrl ? "Terisi" : "Kosong"}</span></CardHead>
          <ImageField label="Foto profil" value={draft.imageUrl ?? ""} onChange={(imageUrl) => change({ imageUrl })} prompt="Taruh foto 4:5 di sini" shape="portrait" />
          <p className="mu sm" style={{ marginTop: 14 }}>Selama kosong, halaman About menampilkan monogram {draft.monogram}.</p>
        </section>
        <section className="card" aria-label="Foto hero">
          <CardHead title="Foto hero"><span className="chip">{draft.heroImageUrl ? "Terisi" : "Opsional"}</span></CardHead>
          <ImageField label="Foto hero" value={draft.heroImageUrl ?? ""} onChange={(heroImageUrl) => change({ heroImageUrl })} prompt="Taruh foto berlatar transparan di sini" shape="tall" />
          <p className="mu sm" style={{ marginTop: 14 }}>Tampil di tengah orbit halaman depan. Selama kosong, orbit menampilkan bola batu.</p>
        </section>
      </aside>
    </TabForm>
  );
}

const isTypo = (item: string) => Object.hasOwn(SKILL_TYPOS, item);

export function SkillsForm({ source }: { source: { skills: WithId<SkillGroup>[]; timeline: WithId<TimelineItem>[] } }) {
  const { draft, change, save, dirty, saving } = useDraft(source, "skill");
  const { skills, timeline } = draft;
  const typos = [...new Set(skills.flatMap(({ items }) => items.filter(isTypo)))];
  const fix = (typo: string) => change({ skills: skills.map((group) => ({ ...group, items: [...new Set(group.items.map((item) => (item === typo ? SKILL_TYPOS[typo] : item)))] })) });
  return (
    <TabForm tab="skill" dirty={dirty} saving={saving} onSave={() => save(saveSkills, SAVED)}>
      <section className="card c7" aria-label="Skill">
        <CardHead title="Skill"><span className="mu sm">{skills.reduce((sum, { items }) => sum + items.length, 0)} skill</span></CardHead>
        <div className="stack">
          <ListEditor items={skills} onChange={(next) => change({ skills: next })} noun="grup" blank={() => ({ id: crypto.randomUUID(), category: "", items: [] })} className="stack skills">
            {(group, set, tools, index) => (
              <>
                <div className="line"><input className="in plain" aria-label={`Nama grup ${index + 1}`} placeholder="Nama grup" value={group.category} onChange={(event) => set({ ...group, category: event.target.value })} />{tools}</div>
                <Chips label={`Skill ${group.category}`} items={group.items} isWrong={isTypo} onChange={(items) => set({ ...group, items })} />
              </>
            )}
          </ListEditor>
          {typos.map((typo) => (
            <div key={typo} className="note">
              <Type size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="gx">“{typo}” salah tulis. Seharusnya {SKILL_TYPOS[typo]}.</span>
              <button type="button" className="btn small" onClick={() => fix(typo)}>Ubah jadi {SKILL_TYPOS[typo]}</button>
            </div>
          ))}
        </div>
      </section>
      <section className="card c5" aria-label="Timeline">
        <CardHead title="Timeline" />
        <ListEditor items={timeline} onChange={(next) => change({ timeline: next })} noun="riwayat" blank={() => ({ id: crypto.randomUUID(), period: "", title: "", description: "", type: "" })} className="folds">
          {(item, set, tools) => <TimelineEntry item={item} set={set} tools={tools} />}
        </ListEditor>
      </section>
    </TabForm>
  );
}

function TimelineEntry({ item, set, tools }: { item: WithId<TimelineItem>; set: (item: WithId<TimelineItem>) => void; tools: ReactNode }) {
  const isBlank = !item.period && !item.title && !item.description && !item.type;
  // A new entry starts open. Not the `open` prop: React would close it again at the first typed letter.
  return (
    <details className="fold" ref={(node) => { if (node && isBlank) node.open = true; }}>
      <summary>
        <span className="gx"><span className="mu sm">{item.period || "Periode"}</span><b>{item.title || "Tanpa judul"}</b><span className="mu sm">{item.description}</span></span>
        {item.type ? <span className="chip">{item.type}</span> : null}
        <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" />
      </summary>
      <div className="stack">
        <div className="two"><Field label="Periode" value={item.period} onChange={(period) => set({ ...item, period })} /><Field label="Jenis" value={item.type} onChange={(type) => set({ ...item, type })} /></div>
        <Field label="Judul" value={item.title} onChange={(title) => set({ ...item, title })} />
        <Field label="Penjelasan" value={item.description} rows={3} onChange={(description) => set({ ...item, description })} />
        {tools}
      </div>
    </details>
  );
}

const shorten = (text: string, max: number) => (text.length > max ? `${text.slice(0, max).trimEnd()} …` : text);

export function SeoForm({ source }: { source: Seo }) {
  const { draft: seo, change, save, dirty, saving } = useDraft(source, "seo");
  return (
    <TabForm tab="seo" dirty={dirty} saving={saving} onSave={() => save(saveSeo, SAVED)}>
      <section className="card c7 stack" aria-label="SEO">
        <Field label="Nama situs" value={seo.siteName} onChange={(siteName) => change({ siteName })} hint="Tampil di header, hasil pencarian, dan ikon aplikasi." />
        <Field label="Judul di Google" value={seo.title} onChange={(title) => change({ title })} hint={`${seo.title.length} karakter. Google biasanya memotong setelah sekitar 60.`} />
        <Field label="Deskripsi di Google" value={seo.description} onChange={(description) => change({ description })} rows={3} hint={`${seo.description.length} karakter. Biasanya terpotong setelah sekitar 160.`} />
        <Field label="Domain utama" type="url" value={seo.url} onChange={(url) => change({ url })} />
        <div className="f"><span className="lb">Kata kunci</span><Chips label="Kata kunci" items={seo.keywords} onChange={(keywords) => change({ keywords })} /></div>
      </section>
      <aside className="c5 stack" aria-label="Pratinjau">
        <section className="card serp" aria-label="Pratinjau hasil pencarian">
          <p className="mu sm" style={{ marginBottom: 14 }}>Pratinjau hasil pencarian</p>
          <div className="row"><span className="fav" aria-hidden="true">{seo.siteName.charAt(0)}</span><div className="gx"><b>{seo.siteName}</b><span className="mu sm">{seo.url}</span></div></div>
          <p className="title">{shorten(seo.title, 60)}</p>
          <p className="mu">{shorten(seo.description, 158)}</p>
        </section>
        <figure className="card og">
          <ImageField label="Gambar pratinjau" value={seo.imageUrl} onChange={(imageUrl) => change({ imageUrl })} prompt="Taruh gambar 1200 × 630 di sini" shape="wide" fallback={DEFAULT_SHARE_IMAGE} format="image/jpeg" />
          <figcaption className="mu sm">Gambar saat tautan situs dibagikan di WhatsApp atau LinkedIn. JPG atau PNG paling aman, ukuran 1200 × 630.</figcaption>
        </figure>
      </aside>
    </TabForm>
  );
}
