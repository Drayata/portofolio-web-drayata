import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProjectRows } from "@/components/admin/project-rows";
import { PageHead, Segments } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects } from "@/lib/content";
import { getTraffic } from "@/lib/traffic";

export const metadata: Metadata = { title: "Proyek" };

const EMPTY = {
  semua: ["Belum ada proyek.", "Tambahkan proyek pertama untuk mengisi halaman depan."],
  tampil: ["Tidak ada yang tampil.", "Nyalakan sakelar pada sebuah draf untuk menampilkannya di situs."],
  draf: ["Tidak ada draf.", "Matikan sakelar Tampil pada sebuah proyek untuk menyimpannya sebagai draf."],
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  await requireAdmin();
  const [{ status }, projects, traffic] = await Promise.all([searchParams, getAdminProjects(), getTraffic(30)]);
  const filter = status === "tampil" || status === "draf" ? status : "semua";
  const visible = projects.filter(({ published }) => published).length;
  const count = { semua: projects.length, tampil: visible, draf: projects.length - visible }[filter];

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
        <span className="mu sm">Lima proyek teratas yang tampil masuk halaman depan, tiga di antaranya juga ke orbit.</span>
      </div>
      {count ? (
        <ProjectRows projects={projects} filter={filter} views={traffic && Object.fromEntries(projects.map(({ id, slug }) => [id, traffic.pages[`/projects/${slug}`]?.views ?? 0]))} />
      ) : <div className="card blank"><p>{EMPTY[filter][0]}</p><p className="mu">{EMPTY[filter][1]}</p></div>}
    </>
  );
}
