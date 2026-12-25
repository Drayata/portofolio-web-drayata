import { Award, Check, Plus, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Field, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { isSampleCertificate, missingCertificateFields } from "@/lib/completeness";
import { getAdminCertifications, getAdminSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Sertifikat" };

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  await requireAdmin();
  const [{ id }, certificates, settings] = await Promise.all([searchParams, getAdminCertifications(), getAdminSettings()]);
  const hide = settings.hideIncompleteCertifications;
  const incompleteItems = certificates.filter((item) => missingCertificateFields(item).length);
  const incomplete = incompleteItems.length;
  const index = Math.max(0, certificates.findIndex((item) => item.id === id));
  const selected = certificates.at(index);
  const missing = selected ? missingCertificateFields(selected) : [];
  const message = !certificates.length
    ? "Belum ada sertifikat."
    : !incomplete
      ? "Semua sertifikat sudah lengkap."
      : hide
        ? `${incomplete} sertifikat belum lengkap dan tidak ditampilkan di situs.`
        : `${incomplete} sertifikat ${incompleteItems.every(isSampleCertificate) ? "masih berisi teks contoh" : "belum lengkap"} dan bisa dilihat siapa pun di halaman Certifications.`;
  const NoteIcon = incomplete ? TriangleAlert : Check;

  return (
    <>
      <PageHead title="Sertifikat," accent="yang benar-benar kamu punya." />
      <div className={`note${incomplete ? "" : " ok"}`} style={{ marginBottom: 16 }}>
        <NoteIcon size={18} strokeWidth={1.8} aria-hidden="true" />
        <span className="gx">{message}</span>
        <span className="row" style={{ color: "var(--text)" }}>
          Sembunyikan yang belum lengkap
          <button type="button" className="sw" role="switch" aria-checked={hide} aria-label="Sembunyikan sertifikat yang belum lengkap dari situs" disabled />
        </span>
      </div>
      <div className="g start">
        <ul className="c7 certs">
          {certificates.map((item) => {
            const bad = missingCertificateFields(item).length > 0;
            return (
              <li key={item.id}>
                <Link className="card" href={`/admin/sertifikat?id=${item.id}`} scroll={false} aria-current={item === selected ? "true" : undefined}>
                  <span className="thumb">
                    {item.imageUrl ? <Image src={item.imageUrl} alt="" fill sizes="(max-width: 680px) 100vw, 380px" /> : <Award size={40} strokeWidth={1.4} aria-hidden="true" />}
                  </span>
                  <span className="body">
                    <b>{item.title || "Tanpa nama"}</b>
                    <span className="mu">{item.issuer || "Penerbit belum diisi"}</span>
                    <span className="row"><span className={`chip ${bad ? "wa" : "ok"}`}>{!bad ? "Lengkap" : isSampleCertificate(item) ? "Teks contoh" : "Belum lengkap"}</span><span className="chip">{bad && hide ? "Disembunyikan" : "Tampil"}</span></span>
                  </span>
                </Link>
              </li>
            );
          })}
          <li><button type="button" className="add" disabled><span className="ib"><Plus size={18} strokeWidth={1.8} aria-hidden="true" /></span>Tambah sertifikat</button></li>
        </ul>
        {selected ? (
          <section className="card c5 stack" aria-label={`Sertifikat ${index + 1}`}>
            <div className="ch" style={{ margin: 0 }}><h2>Sertifikat {index + 1}</h2><span className="mu sm">{missing.length ? `Belum diisi: ${missing.join(", ")}` : "Data sudah lengkap"}</span></div>
            <div className="f">
              <span className="lb">Gambar</span>
              <div className="drop tall">{selected.imageUrl ? <Image src={selected.imageUrl} alt={`Gambar ${selected.title}`} fill sizes="500px" /> : "Belum ada gambar"}</div>
            </div>
            <Field label="Nama sertifikat" value={selected.title} placeholder="Sesuai yang tertulis di sertifikat" />
            <div className="two"><Field label="Penerbit" value={selected.issuer} /><Field label="Terbit" value={selected.issuedAt} placeholder="Bulan tahun" /></div>
            <Field label="Tautan verifikasi" type="url" value={selected.credentialUrl} placeholder="https://" hint="Boleh kosong. Tombol “Verify credential” ikut disembunyikan." />
            <div className="row" style={{ justifyContent: "space-between" }}>
              <button type="button" className="btn danger" disabled>Hapus</button>
              <button type="button" className="btn ink" disabled>Simpan</button>
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
