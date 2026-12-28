import { Award, BriefcaseBusiness, FileText, FolderOpen, Image as ImageIcon, Link2Off, Mail, Search, Type } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CompletenessGauge } from "@/components/admin/completeness-gauge";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { busiest, Delta, Heatmap, LivePill, MiniBars, Ranked, Ring, ShareBar, Spark, VisitorsInfo } from "@/components/admin/traffic-parts";
import { CardHead, NoTraffic, PageHead, RangeBar } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { checkContent, type AreaKey } from "@/lib/completeness";
import {
  getAdminCertifications, getAdminProfile, getAdminProjects, getAdminSeo, getAdminSettings, getAdminSkills, getAdminSocialLinks, getAdminTimeline,
} from "@/lib/content";
import { formatNumber } from "@/lib/format";
import { readRange } from "@/lib/range";
import { getTraffic } from "@/lib/traffic";
import { SOURCES } from "@/lib/visits";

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

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ rentang?: string | string[] }> }) {
  await requireAdmin();
  const range = readRange((await searchParams).rentang);
  const [profile, seo, socialLinks, projects, certifications, skills, timeline, settings, traffic] = await Promise.all([
    getAdminProfile(), getAdminSeo(), getAdminSocialLinks(), getAdminProjects(), getAdminCertifications(), getAdminSkills(), getAdminTimeline(), getAdminSettings(), getTraffic(range.days),
  ]);
  const content = checkContent({ profile, seo, socialLinks, projects, certifications, skills, timeline }, settings.hideIncompleteCertifications);

  const failed = !traffic;
  const data = traffic && !traffic.isEmpty ? traffic : null;
  const now = traffic?.current;
  const before = traffic?.previous;
  const peak = data?.buckets.reduce((best, bucket) => (bucket.visitors > best.visitors ? bucket : best));
  const caseStudies = projects
    .map(({ id, title, slug }) => ({ id, title, views: data?.pages[`/projects/${slug}`]?.views ?? 0 }))
    .filter(({ views }) => views)
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);
  const last = (count: number) => data?.buckets.slice(-count) ?? [];
  const kpis = [
    { label: "Pengunjung", key: "visitors", tone: "dk", href: "/admin/trafik", more: "Lihat trafik", info: <VisitorsInfo />, picture: <MiniBars values={last(5).map(({ visitors }) => visitors)} /> },
    { label: "Halaman dibuka", key: "views", tone: "", href: "/admin/trafik#halaman", more: "Lihat per halaman", picture: data ? <Spark buckets={last(12)} /> : null },
    { label: "Buka studi kasus", key: "readers", tone: "g1", href: "/admin/proyek", more: "Lihat proyek", picture: <Ring part={now?.readers ?? 0} total={now?.visitors ?? 0} /> },
    { label: "Klik kontak", key: "contacts", tone: "g2", href: "/admin/trafik#kanal", more: "Lihat per kanal", picture: <MiniBars thin values={last(10).map(({ contacts }) => contacts)} /> },
  ] as const;

  return (
    <>
      <PageHead title="Ringkasan," accent={`${range.label} terakhir.`}><LivePill traffic={traffic} /></PageHead>
      <RangeBar path="/admin" range={range} />
      <section className="g kpi" aria-label="Angka utama">
        {kpis.map(({ label, key, tone, href, more, picture, ...rest }) => (
          <article key={key} className={`card c3 ${tone}`}>
            <div className="row titled"><h2 className="mu">{label}</h2>{"info" in rest ? rest.info : null}</div>
            <div className="kpi-body">
              <div><p className="kv">{now ? formatNumber(now[key]) : "–"}</p>{now && before ? <Delta now={now[key]} before={before[key]} /> : <p className="mu sm">Belum bisa dimuat</p>}</div>
              {data ? <div className="viz" aria-hidden="true">{picture}</div> : null}
            </div>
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
          <CardHead title={`Pengunjung per ${range.days > 31 ? "minggu" : "hari"}`}>{data && peak ? <span className="mu sm">{formatNumber(data.current.visitors)} pengunjung, puncak {peak.label}</span> : null}</CardHead>
          {data ? <TrafficChart key={range.key} buckets={data.buckets} kind="bars" /> : <NoTraffic failed={failed}>Grafik muncul setelah ada kunjungan. Browser yang masuk ke admin dan situs dari npm run dev tidak dihitung.</NoTraffic>}
        </section>
        <section className="card c7" aria-label="Jam ramai">
          <CardHead title="Jam ramai">{data ? <span className="mu sm">{busiest(data.hours)}</span> : null}</CardHead>
          {data ? <><Heatmap hours={data.hours} /><p className="mu sm heat-note">Jumlah halaman dibuka, waktu WIB.</p></> : <NoTraffic failed={failed}>Hari dan jam teramai akan terlihat di sini.</NoTraffic>}
        </section>
        <section className="card c5" aria-label="Sumber kunjungan">
          <CardHead title="Datang dari">{data ? <span className="mu sm">pengunjung</span> : null}</CardHead>
          {data ? <Ranked items={SOURCES.map((name) => ({ name, value: data.sources[name] ?? 0 }))} total={data.current.visitors} /> : <NoTraffic failed={failed}>Google, LinkedIn, GitHub, dan sumber lain.</NoTraffic>}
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
          {data && caseStudies.length ? (
            <>
              <ol className="top-list">
                {caseStudies.map(({ id, title, views }, index) => (
                  <li key={id}><Link href={`/admin/proyek/${id}`}><span className="rank" aria-hidden="true">{index + 1}</span><span className="gx"><span className="pair"><b>{title}</b><span>{formatNumber(views)}</span></span><ShareBar value={views} max={caseStudies[0].views} /></span></Link></li>
                ))}
              </ol>
              <div className="takeaway"><p>{Math.round((data.current.readers / data.current.visitors) * 100)} dari 100 pengunjung lanjut membuka studi kasus.</p><p className="mu sm">Itu halaman yang paling menjelaskan cara kerjamu ke recruiter.</p></div>
            </>
          ) : data ? <div className="empty"><b>Belum ada studi kasus yang dibuka.</b><span>Dalam {range.label} terakhir.</span></div> : <NoTraffic failed={failed}>Urutan studi kasus akan terlihat di sini.</NoTraffic>}
        </section>
      </div>
    </>
  );
}
