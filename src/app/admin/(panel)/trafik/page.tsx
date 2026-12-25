import type { Metadata } from "next";
import Link from "next/link";
import { CardHead, NoTraffic, PageHead, RangeBar } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { numberWord } from "@/lib/completeness";
import { getAdminProjects, getAdminSocialLinks } from "@/lib/content";
import { readRange } from "@/lib/range";
import { checkLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Trafik" };

const FIXED_PAGES = [
  { title: "Projects", path: "/" },
  { title: "About", path: "/about" },
  { title: "Certifications", path: "/certifications" },
];

export default async function TrafficPage({ searchParams }: { searchParams: Promise<{ rentang?: string | string[] }> }) {
  await requireAdmin();
  const [{ rentang }, projects, socialLinks] = await Promise.all([searchParams, getAdminProjects(), getAdminSocialLinks()]);
  const pages = [...FIXED_PAGES, ...projects.filter(({ published }) => published).map(({ title, slug }) => ({ title, path: `/projects/${slug}` }))];
  const channels = [
    { label: "Email", shown: true },
    { label: "Salin alamat email", shown: true },
    ...socialLinks.map((link) => ({ label: link.label, shown: checkLink(link).ok })),
  ].sort((a, b) => Number(b.shown) - Number(a.shown));
  const hidden = channels.filter(({ shown }) => !shown).length;

  return (
    <>
      <PageHead title="Trafik," accent="dari mana dan ke mana." />
      <RangeBar path="/admin/trafik" range={readRange(rentang)} />
      <div className="g">
        <section className="card c8" aria-label="Pengunjung dan halaman dibuka">
          <CardHead title="Pengunjung dan halaman dibuka" />
          <NoTraffic>Grafik muncul setelah ada kunjungan.</NoTraffic>
        </section>
        <section className="card dk c4" aria-label="Alur ke kontak">
          <CardHead title="Alur ke kontak" />
          <NoTraffic>Dari kunjungan pertama sampai klik kontak.</NoTraffic>
        </section>
        <section className="card c8" id="halaman" aria-label="Halaman">
          <CardHead title="Halaman"><span className="mu sm">Semua rute yang ada di situs sekarang</span></CardHead>
          <div className="tw">
            <table className="t">
              <thead><tr><th scope="col">Halaman</th><th scope="col" className="r">Dibuka</th><th scope="col" className="r">Lama rata-rata</th></tr></thead>
              <tbody>
                {pages.map(({ title, path }) => (
                  <tr key={path}><th scope="row"><b>{title}</b><span className="mu sm">{path}</span></th><td className="r">–</td><td className="r">–</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="card g1 c4 col" id="kanal" aria-label="Klik kontak per kanal">
          <CardHead title="Klik kontak per kanal" />
          <ul>
            {channels.map(({ label, shown }) => (
              <li key={label} className="li tight"><span className="gx">{label}</span>{shown ? <b>–</b> : <span className="mu sm">tidak tampil di situs</span>}</li>
            ))}
          </ul>
          {hidden ? <Link className="more bottom" href="/admin/profil?tab=tautan"><span>Perbaiki {numberWord(hidden)} tautan yang hilang</span></Link> : null}
        </section>
        <section className="card c4" aria-label="Perangkat">
          <CardHead title="Perangkat" />
          <NoTraffic>Porsi ponsel, desktop, dan tablet.</NoTraffic>
        </section>
        <section className="card c8" aria-label="Kunjungan terbaru">
          <CardHead title="Kunjungan terbaru"><span className="mu sm">Tanpa nama atau alamat IP</span></CardHead>
          <NoTraffic>Lima kunjungan terakhir akan terlihat di sini.</NoTraffic>
        </section>
      </div>
    </>
  );
}
