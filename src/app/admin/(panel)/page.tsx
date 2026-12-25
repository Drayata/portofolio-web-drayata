import { Award, BriefcaseBusiness, FileText, FolderOpen, Image as ImageIcon, Link2Off, Mail, Search, Type } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CompletenessGauge } from "@/components/admin/completeness-gauge";
import { CardHead, NoTraffic, PageHead, RangeBar } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { checkContent, type AreaKey } from "@/lib/completeness";
import {
  getAdminCertifications, getAdminProfile, getAdminProjects, getAdminSeo, getAdminSettings, getAdminSkills, getAdminSocialLinks, getAdminTimeline,
} from "@/lib/content";
import { readRange } from "@/lib/range";

export const metadata: Metadata = { title: "Dashboard" };

const ICONS: Record<AreaKey, typeof Award> = {
  certificates: Award,
  links: Link2Off,
  projectLinks: FolderOpen,
  photo: ImageIcon,
  typos: Type,
  email: Mail,
  caseStudies: FileText,
  timeline: BriefcaseBusiness,
  seo: Search,
};

const KPIS = [
  { label: "Pengunjung", tone: "dk", href: "/admin/trafik", more: "Lihat trafik" },
  { label: "Halaman dibuka", tone: "", href: "/admin/trafik#halaman", more: "Lihat per halaman" },
  { label: "Buka studi kasus", tone: "g1", href: "/admin/proyek", more: "Lihat proyek" },
  { label: "Klik kontak", tone: "g2", href: "/admin/trafik#kanal", more: "Lihat per kanal" },
];

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ rentang?: string | string[] }> }) {
  await requireAdmin();
  const [{ rentang }, profile, seo, socialLinks, projects, certifications, skills, timeline, settings] = await Promise.all([
    searchParams, getAdminProfile(), getAdminSeo(), getAdminSocialLinks(), getAdminProjects(), getAdminCertifications(), getAdminSkills(), getAdminTimeline(), getAdminSettings(),
  ]);
  const range = readRange(rentang);
  const content = checkContent({ profile, seo, socialLinks, projects, certifications, skills, timeline }, settings.hideIncompleteCertifications);

  return (
    <>
      <PageHead title="Ringkasan," accent={`${range.label} terakhir.`} />
      <RangeBar path="/admin" range={range} />
      <section className="g kpi" aria-label="Angka utama">
        {KPIS.map(({ label, tone, href, more }) => (
          <article key={label} className={`card c3 ${tone}`}>
            <h2 className="mu">{label}</h2>
            <p className="kv">–</p>
            <p className="mu sm">Belum ada data</p>
            <Link className="more" href={href}><span>{more}</span></Link>
          </article>
        ))}
      </section>
      <div className="g">
        <section className="card dk c4 col" aria-label="Kelengkapan konten">
          <CardHead title="Kelengkapan konten"><span className="chip">Dari isi database</span></CardHead>
          <CompletenessGauge {...content} />
          <h3>{content.headline}</h3>
          <p className="mu sm">{content.summary}</p>
          {content.issues.length ? <a className="more bottom bare" href="#beres"><span>Lihat yang perlu dibereskan</span></a> : null}
        </section>
        <section className="card c8 col" aria-label="Grafik pengunjung">
          <CardHead title="Pengunjung per hari" />
          <NoTraffic>Grafik muncul setelah ada kunjungan.</NoTraffic>
        </section>
        <section className="card c7" aria-label="Jam ramai">
          <CardHead title="Jam ramai" />
          <NoTraffic>Hari dan jam teramai akan terlihat di sini.</NoTraffic>
        </section>
        <section className="card c5" aria-label="Sumber kunjungan">
          <CardHead title="Datang dari" />
          <NoTraffic>Google, LinkedIn, GitHub, dan sumber lain.</NoTraffic>
        </section>
        <section className="card c7" id="beres" aria-label="Perlu dibereskan">
          <CardHead title="Perlu dibereskan">
            <span className={`chip ${content.issues.length ? "wa" : "ok"}`}>{content.issues.length ? `${content.total - content.passed} cek belum lolos` : "Semua beres"}</span>
          </CardHead>
          {content.issues.length ? (
            <ul>
              {content.issues.map(({ area, title, detail, action, href }) => {
                const Icon = ICONS[area];
                return (
                  <li key={area} className="li">
                    <span className="ib"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                    <div className="gx"><p><b>{title}</b></p><p className="mu sm">{detail}</p></div>
                    <Link className="btn small" href={href} aria-label={`${action}: ${title}`}>{action}</Link>
                  </li>
                );
              })}
            </ul>
          ) : <p className="mu">Tidak ada yang perlu dibereskan. Semua {content.total} cek lolos.</p>}
        </section>
        <section className="card c5" aria-label="Studi kasus paling dibuka">
          <CardHead title="Studi kasus paling dibuka"><Link className="sm" href="/admin/proyek">Semua proyek</Link></CardHead>
          <NoTraffic>Urutan studi kasus akan terlihat di sini.</NoTraffic>
        </section>
      </div>
    </>
  );
}
