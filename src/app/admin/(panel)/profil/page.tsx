import { ArrowUpRight, Type } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { CardHead, Field, PageHead, Segments } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { SKILL_TYPOS } from "@/lib/completeness";
import { getAdminProfile, getAdminSeo, getAdminSkills, getAdminSocialLinks, getAdminTimeline } from "@/lib/content";
import { checkLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil & situs" };

const TABS = { tautan: "Tautan", identitas: "Identitas", skill: "Skill dan timeline", seo: "SEO" };
type Tab = keyof typeof TABS;

async function LinksTab() {
  const [links, profile] = await Promise.all([getAdminSocialLinks(), getAdminProfile()]);
  const shown = links.filter((link) => checkLink(link).ok);
  return (
    <div className="g start">
      <section className="card c7" aria-label="Tautan sosial">
        <CardHead title="Tautan sosial"><span className="mu sm">{shown.length} dari {links.length} tampil di situs</span></CardHead>
        <ul className="links">
          {links.map((link) => {
            const { ok, message } = checkLink(link);
            return (
              <li key={link.id} className="li">
                <div className="gx"><Field label={link.label} type="url" value={link.href ?? ""} hint={message} badge={<span className={`chip ${ok ? "ok" : "ba"}`}>{ok ? "Tampil di situs" : "Disembunyikan"}</span>} /></div>
              </li>
            );
          })}
          <li className="li"><div className="gx"><Field label="Email" type="email" value={profile.email} /></div></li>
        </ul>
      </section>
      <aside className="card dk c5 contact" aria-label="Pratinjau kontak">
        <p className="mu sm">Pratinjau bagian kontak</p>
        <p lang="en">Have an opportunity or an interesting problem? <em>Let’s talk.</em></p>
        <p className="mu">{profile.email}</p>
        <div className="row">{shown.map(({ id, label }) => <span key={id}>{label} <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" /></span>)}</div>
      </aside>
    </div>
  );
}

async function IdentityTab() {
  const profile = await getAdminProfile();
  return (
    <div className="g start">
      <section className="card c8 stack" aria-label="Identitas">
        <div className="two"><Field label="Nama" value={profile.name} /><Field label="Peran" value={profile.role} /></div>
        <div className="two"><Field label="Monogram" value={profile.monogram} hint="Tampil di About selama foto kosong." /><Field label="Peran pendukung" value={profile.supportingRole} /></div>
        <Field label="Kalimat setelah nama" value={profile.headline} hint="Tampil miring di judul halaman depan." />
        <Field label="Deskripsi halaman depan" value={profile.description} rows={3} />
        <Field label="Ketersediaan" value={profile.availability} />
        <Field label="Tentang saya" value={profile.about} rows={8} />
        <Field label="Pendidikan" value={profile.education} />
        <div className="f"><span className="lb">Sedang dipelajari</span><div className="in">{profile.exploring.map((item) => <span key={item} className="chip big">{item}</span>)}</div></div>
        <div className="two"><Field label="Lokasi" value={profile.location} /><Field label="Zona waktu" value={profile.timezone} /></div>
      </section>
      <aside className="c4 stack" aria-label="Foto">
        <section className="card" aria-label="Foto profil">
          <CardHead title="Foto profil"><span className={`chip ${profile.imageUrl ? "ok" : "wa"}`}>{profile.imageUrl ? "Terisi" : "Kosong"}</span></CardHead>
          <div className="drop portrait">{profile.imageUrl ? <Image src={profile.imageUrl} alt="Foto profil saat ini" fill sizes="420px" /> : "Belum ada foto"}</div>
          <p className="mu sm" style={{ marginTop: 14 }}>Selama kosong, halaman About menampilkan monogram {profile.monogram}.</p>
        </section>
        <section className="card" aria-label="Foto hero">
          <CardHead title="Foto hero"><span className="chip">{profile.heroImageUrl ? "Terisi" : "Opsional"}</span></CardHead>
          <div className="drop tall">{profile.heroImageUrl ? <Image src={profile.heroImageUrl} alt="Foto hero saat ini" fill sizes="420px" /> : "Belum ada foto"}</div>
          <p className="mu sm" style={{ marginTop: 14 }}>Foto berlatar transparan di tengah orbit. Selama kosong, orbit menampilkan bola batu.</p>
        </section>
      </aside>
    </div>
  );
}

async function SkillsTab() {
  const [groups, timeline] = await Promise.all([getAdminSkills(), getAdminTimeline()]);
  const typos = groups.flatMap(({ items }) => items.filter((item) => Object.hasOwn(SKILL_TYPOS, item)));
  return (
    <div className="g start">
      <section className="card c7" aria-label="Skill">
        <CardHead title="Skill"><span className="mu sm">{groups.reduce((sum, { items }) => sum + items.length, 0)} skill</span></CardHead>
        <div className="stack">
          {groups.map(({ id, category, items }) => (
            <div key={id} className="f">
              <p className="lb">{category}</p>
              <ul className="row">{items.map((item) => <li key={item} className={`chip big${typos.includes(item) ? " wa" : ""}`}>{item}</li>)}</ul>
            </div>
          ))}
          {typos.map((item) => (
            <div key={item} className="note"><Type size={18} strokeWidth={1.8} aria-hidden="true" /><span className="gx">“{item}” salah tulis. Seharusnya {SKILL_TYPOS[item]}.</span></div>
          ))}
        </div>
      </section>
      <section className="card c5" aria-label="Timeline">
        <CardHead title="Timeline" />
        {timeline.length ? (
          <ol>
            {timeline.map(({ id, period, title, description, type }) => (
              <li key={id} className="li top-align">
                <div className="gx"><p className="mu sm">{period}</p><p><b>{title}</b></p><p className="mu sm">{description}</p></div>
                <span className="chip">{type}</span>
              </li>
            ))}
          </ol>
        ) : <p className="mu">Belum ada isi.</p>}
      </section>
    </div>
  );
}

const shorten = (text: string, max: number) => (text.length > max ? `${text.slice(0, max).trimEnd()} …` : text);

async function SeoTab() {
  const seo = await getAdminSeo();
  return (
    <div className="g start">
      <section className="card c7 stack" aria-label="SEO">
        <Field label="Nama situs" value={seo.siteName} hint="Tampil di header, hasil pencarian, dan ikon aplikasi." />
        <Field label="Judul di Google" value={seo.title} hint={`${seo.title.length} karakter. Google biasanya memotong setelah sekitar 60.`} />
        <Field label="Deskripsi di Google" value={seo.description} rows={3} hint={`${seo.description.length} karakter. Biasanya terpotong setelah sekitar 160.`} />
        <Field label="Domain utama" type="url" value={seo.url} />
        <div className="f"><p className="lb">Kata kunci</p><ul className="row">{seo.keywords.map((item) => <li key={item} className="chip big">{item}</li>)}</ul></div>
      </section>
      <aside className="c5 stack" aria-label="Pratinjau">
        <section className="card serp" aria-label="Pratinjau hasil pencarian">
          <p className="mu sm" style={{ marginBottom: 14 }}>Pratinjau hasil pencarian</p>
          <div className="row"><span className="fav" aria-hidden="true">{seo.siteName.charAt(0)}</span><div className="gx"><b>{seo.siteName}</b><span className="mu sm">{seo.url}</span></div></div>
          <p className="title">{shorten(seo.title, 60)}</p>
          <p className="mu">{shorten(seo.description, 158)}</p>
        </section>
        <figure className="card og">
          {seo.imageUrl ? <Image src={seo.imageUrl} alt="Gambar pratinjau saat ini" width={1200} height={630} sizes="(max-width: 1260px) 100vw, 520px" /> : <div className="drop">Belum ada gambar</div>}
          <figcaption className="mu sm">Gambar saat tautan situs dibagikan di WhatsApp atau LinkedIn.</figcaption>
        </figure>
      </aside>
    </div>
  );
}

const PANELS: Record<Tab, () => Promise<React.ReactElement>> = { tautan: LinksTab, identitas: IdentityTab, skill: SkillsTab, seo: SeoTab };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  await requireAdmin();
  const { tab } = await searchParams;
  const current: Tab = typeof tab === "string" && Object.hasOwn(TABS, tab) ? (tab as Tab) : "tautan";
  const Panel = PANELS[current];
  return (
    <>
      <PageHead title="Profil dan situs," accent="yang orang lihat dulu.">
        <div className="row"><span className="chip ok">Tersimpan</span><button type="button" className="btn ink" disabled>Simpan perubahan</button></div>
      </PageHead>
      <div className="bar">
        <Segments label="Bagian profil" items={(Object.keys(TABS) as Tab[]).map((key) => ({ href: `/admin/profil?tab=${key}`, label: TABS[key], active: key === current }))} />
      </div>
      <Panel />
    </>
  );
}
