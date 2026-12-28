import type { Metadata } from "next";
import Link from "next/link";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { Legend, LivePill, ShareBar, VisitorsInfo } from "@/components/admin/traffic-parts";
import { CardHead, NoTraffic, PageHead, RangeBar } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { numberWord } from "@/lib/completeness";
import { getAdminProjects, getAdminSocialLinks } from "@/lib/content";
import { formatNumber, formatSeconds, formatShare } from "@/lib/format";
import { readRange } from "@/lib/range";
import { getTraffic, type Traffic } from "@/lib/traffic";
import { checkLink } from "@/lib/utils";
import { CHANNELS, DEVICES } from "@/lib/visits";

export const metadata: Metadata = { title: "Trafik" };

const FIXED_PAGES = [
  { title: "Home", path: "/" },
  { title: "Projects", path: "/projects" },
  { title: "About", path: "/about" },
  { title: "Certifications", path: "/certifications" },
];
const DEVICE_COLORS = { Ponsel: "var(--h4)", Desktop: "var(--h2)", Tablet: "var(--h1)" };
const MAX_STEPS = 5;

const jakarta = { timeZone: "Asia/Jakarta" } as const;
const day = new Intl.DateTimeFormat("id-ID", { ...jakarta, day: "numeric", month: "short" });
const clock = new Intl.DateTimeFormat("id-ID", { ...jakarta, hour: "2-digit", minute: "2-digit", hour12: false });
function formatStart(started: string) {
  const date = new Date(started);
  return day.format(date) === day.format(new Date()) ? clock.format(date) : `${day.format(date)}, ${clock.format(date)}`;
}

/** "Projects, Ruang Usaha Kita, klik WhatsApp": page names and clicks in order, without repeats in a row. */
function describeSteps(steps: Traffic["latest"][number]["steps"], titles: Map<string, string>) {
  const names = steps.map(({ path, channel }) => (channel ? `klik ${channel}` : (titles.get(path) ?? path))).filter((name, index, all) => name !== all[index - 1]);
  const rest = names.length - MAX_STEPS;
  return names.slice(0, MAX_STEPS).join(", ") + (rest > 0 ? `, dan ${rest} lagi` : "");
}

export default async function TrafficPage({ searchParams }: { searchParams: Promise<{ rentang?: string | string[] }> }) {
  await requireAdmin();
  const range = readRange((await searchParams).rentang);
  const [projects, socialLinks, traffic] = await Promise.all([getAdminProjects(), getAdminSocialLinks(), getTraffic(range.days)]);
  const failed = !traffic;
  const data = traffic && !traffic.isEmpty ? traffic : null;
  const { visitors = 0, readers = 0, aboutVisitors = 0, contactVisitors = 0 } = data?.current ?? {};

  const pages = [...FIXED_PAGES, ...projects.filter(({ published }) => published).map(({ title, slug }) => ({ title, path: `/projects/${slug}` }))]
    .map((page) => ({ ...page, views: data?.pages[page.path]?.views ?? 0, seconds: data?.pages[page.path]?.seconds ?? null }))
    .sort((a, b) => b.views - a.views);
  const mostViews = Math.max(1, ...pages.map(({ views }) => views));
  const titles = new Map([...FIXED_PAGES.map(({ path, title }) => [path, title] as const), ...projects.map(({ slug, title }) => [`/projects/${slug}`, title] as const)]);

  const isShown = (channel: string) => {
    const link = socialLinks.find(({ label }) => label === channel);
    return channel === "Email" || channel === "Salin alamat email" || Boolean(link && checkLink(link).ok);
  };
  const channels = CHANNELS.map((name) => ({ name, shown: isShown(name), clicks: data?.channels[name] ?? 0 })).sort((a, b) => Number(b.shown) - Number(a.shown));
  const hidden = channels.filter(({ shown }) => !shown).length;
  const funnel = [
    { name: "Semua pengunjung", value: visitors },
    { name: "Buka studi kasus", value: readers },
    { name: "Buka About", value: aboutVisitors },
    { name: "Klik kontak", value: contactVisitors },
  ];

  return (
    <>
      <PageHead title="Trafik," accent="dari mana dan ke mana."><LivePill traffic={traffic} /></PageHead>
      <RangeBar path="/admin/trafik" range={range} />
      <div className="g">
        <section className="card c8" aria-label="Pengunjung dan halaman dibuka">
          <CardHead title="Pengunjung dan halaman dibuka" info={<VisitorsInfo />}>
            {data ? <Legend items={[["Halaman dibuka", "var(--ink)"], ["Pengunjung", "var(--h2)"]]} /> : null}
          </CardHead>
          {data ? <TrafficChart key={range.key} buckets={data.buckets} kind="lines" /> : <NoTraffic failed={failed}>Grafik muncul setelah ada kunjungan. Browser yang masuk ke admin dan situs dari npm run dev tidak dihitung.</NoTraffic>}
        </section>
        <section className="card dk c4" aria-label="Alur ke kontak">
          <CardHead title="Alur ke kontak">{data ? <span className="mu sm">{formatShare(contactVisitors, visitors)} berakhir di kontak</span> : null}</CardHead>
          {data ? (
            <ol className="funnel">
              {funnel.map(({ name, value }) => (
                <li key={name}><p className="pair"><span className="mu">{name}</span><span className="mu sm">{formatShare(value, visitors)}</span></p><p className="fv">{formatNumber(value)}</p><ShareBar value={value} max={visitors} /></li>
              ))}
            </ol>
          ) : <NoTraffic failed={failed}>Dari kunjungan pertama sampai klik kontak.</NoTraffic>}
        </section>
        <section className="card c8" id="halaman" aria-label="Halaman">
          <CardHead title="Halaman"><span className="mu sm">Semua rute yang ada di situs sekarang</span></CardHead>
          <div className="tw" tabIndex={0} role="group" aria-label="Tabel halaman">
            <table className="t pages">
              <thead><tr><th scope="col">Halaman</th><th scope="col" className="r">Dibuka</th><td className="only-wide" /><th scope="col" className="r">Lama rata-rata</th></tr></thead>
              <tbody>
                {pages.map(({ title, path, views, seconds }) => (
                  <tr key={path}>
                    <th scope="row"><b>{title}</b><span className="mu sm">{path}</span></th>
                    <td className="r">{data ? formatNumber(views) : "–"}</td>
                    <td className="only-wide"><ShareBar value={views} max={mostViews} /></td>
                    <td className="r">{seconds === null ? "–" : formatSeconds(seconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card g1 c4 col" id="kanal" aria-label="Klik kontak per kanal">
          <CardHead title="Klik kontak per kanal" />
          <ul>
            {channels.map(({ name, shown, clicks }) => (
              <li key={name} className="li tight"><span className="gx">{name}</span>{shown || clicks ? <b>{data ? formatNumber(clicks) : "–"}</b> : null}{shown ? null : <span className="mu sm">tidak tampil di situs</span>}</li>
            ))}
          </ul>
          {hidden ? <Link className="more bottom" href="/admin/profil?tab=tautan"><span>Perbaiki {numberWord(hidden)} tautan yang hilang</span></Link> : null}
        </section>
        <section className="card c4" aria-label="Perangkat">
          <CardHead title="Perangkat" />
          {data ? (
            <>
              <div className="split" aria-hidden="true">{DEVICES.map((name) => (data.devices[name] ? <span key={name} style={{ flexGrow: data.devices[name], background: DEVICE_COLORS[name] }} /> : null))}</div>
              <ul>
                {DEVICES.map((name) => <li key={name} className="li tight"><i className="key" style={{ background: DEVICE_COLORS[name] }} /><span className="gx">{name}</span><b>{formatShare(data.devices[name] ?? 0, visitors)}</b></li>)}
              </ul>
            </>
          ) : <NoTraffic failed={failed}>Porsi ponsel, desktop, dan tablet.</NoTraffic>}
        </section>
        <section className="card c8" aria-label="Kunjungan terbaru">
          <CardHead title="Kunjungan terbaru"><span className="mu sm">Tanpa nama atau alamat IP</span></CardHead>
          {data ? (
            <div className="tw" tabIndex={0} role="group" aria-label="Tabel kunjungan terbaru">
              <table className="t latest">
                <thead><tr><th scope="col">Waktu</th><th scope="col">Dari</th><th scope="col">Halaman yang dibuka</th><th scope="col">Perangkat</th></tr></thead>
                <tbody>
                  {data.latest.map(({ started, source, device, steps }, index) => (
                    <tr key={index}><td className="mu">{formatStart(started)}</td><td>{source}</td><td>{describeSteps(steps, titles)}</td><td className="mu">{device}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <NoTraffic failed={failed}>Lima kunjungan terakhir akan terlihat di sini.</NoTraffic>}
        </section>
      </div>
    </>
  );
}
