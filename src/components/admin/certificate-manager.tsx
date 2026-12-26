"use client";

import { Award, Check, Plus, TriangleAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { deleteCertification, saveCertification, setHideIncomplete } from "@/app/admin/(panel)/actions";
import { isSampleCertificate, missingCertificateFields } from "@/lib/completeness";
import type { Certification, WithId } from "@/types/portfolio";
import { ConfirmDialog } from "./confirm-dialog";
import { Field, OrderButtons, SaveStatus } from "./fields";
import { ImageField } from "./image-field";
import { Switch } from "./switch";
import { UnsavedGuard } from "./unsaved-guard";
import { attempt, useDraft } from "./use-draft";
import { useOrder } from "./use-order";

const NEW = "baru";
const BLANK: Certification = { title: "", issuer: "", issuedAt: "", credentialUrl: "", imageUrl: "" };

export function CertificateManager({ certificates, hide, selectedId }: { certificates: WithId<Certification>[]; hide: boolean; selectedId?: string }) {
  const router = useRouter();
  const [ordered, swap] = useOrder("certifications", certificates, "Urutan sertifikat diperbarui");
  const isNew = selectedId === NEW || !ordered.length;
  const stored = isNew ? undefined : (ordered.find(({ id }) => id === selectedId) ?? ordered[0]);
  const id = stored?.id ?? null;
  const { draft, change, save, dirty, saving } = useDraft<Certification>(stored ?? BLANK, id ?? NEW);
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const cards = [...ordered.map((item) => (item.id === id ? { ...item, ...draft } : item)), ...(isNew ? [{ ...draft, id: NEW }] : [])];
  const index = id ? ordered.findIndex((item) => item.id === id) : ordered.length;
  const missing = missingCertificateFields(draft);
  const incomplete = certificates.filter((item) => missingCertificateFields(item).length);
  const message = !certificates.length
    ? "Belum ada sertifikat."
    : !incomplete.length
      ? "Semua sertifikat sudah lengkap."
      : hide
        ? `${incomplete.length} sertifikat belum lengkap dan tidak ditampilkan di situs.`
        : `${incomplete.length} sertifikat ${incomplete.every(isSampleCertificate) ? "masih berisi teks contoh" : "belum lengkap"} dan bisa dilihat siapa pun di halaman Certifications.`;
  const NoteIcon = incomplete.length ? TriangleAlert : Check;

  function submit(event: FormEvent) {
    event.preventDefault();
    save(
      (values) => saveCertification(id, values),
      (saved) => { const left = missingCertificateFields(saved); return left.length ? `Tersimpan, tapi belum lengkap: ${left.join(", ")}` : "Sertifikat disimpan"; },
      (saved) => { if (!id) router.replace(`/admin/sertifikat?id=${saved.id}`, { scroll: false }); },
    );
  }
  async function remove() {
    if (!id) return;
    setDeleting(true);
    const done = await attempt(() => deleteCertification(id), "Sertifikat dihapus");
    setDeleting(false);
    setAsking(false);
    if (done) router.replace("/admin/sertifikat", { scroll: false });
  }

  return (
    <>
      <div className={`note${incomplete.length ? "" : " ok"}`} style={{ marginBottom: 16 }}>
        <NoteIcon size={18} strokeWidth={1.8} aria-hidden="true" />
        <span className="gx">{message}</span>
        <span className="row" style={{ color: "var(--text)" }}>
          Sembunyikan yang belum lengkap
          <Switch checked={hide} label="Sembunyikan sertifikat yang belum lengkap dari situs" action={setHideIncomplete} on="Yang belum lengkap disembunyikan" off="Semua sertifikat ditampilkan" />
        </span>
      </div>
      <div className="g start">
        <ul className="c7 certs">
          {cards.map((item) => {
            const bad = missingCertificateFields(item).length > 0;
            const current = item.id === (id ?? NEW);
            return (
              <li key={item.id}>
                <Link className="card" href={`/admin/sertifikat?id=${item.id}`} scroll={false} aria-current={current ? "true" : undefined}>
                  <span className="thumb">
                    {item.imageUrl ? <Image src={item.imageUrl} alt="" fill sizes="(max-width: 680px) 100vw, 380px" /> : <Award size={40} strokeWidth={1.4} aria-hidden="true" />}
                  </span>
                  <span className="body">
                    <b>{item.title || "Tanpa nama"}</b>
                    <span className="mu">{item.issuer || "Penerbit belum diisi"}</span>
                    <span className="row">
                      <span className={`chip ${bad ? "wa" : "ok"}`}>{!bad ? "Lengkap" : isSampleCertificate(item) ? "Teks contoh" : "Belum lengkap"}</span>
                      <span className="chip">{item.id === NEW ? "Belum disimpan" : bad && hide ? "Disembunyikan" : "Tampil"}</span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
          {isNew ? null : <li><Link className="add" href={`/admin/sertifikat?id=${NEW}`} scroll={false}><span className="ib"><Plus size={18} strokeWidth={1.8} aria-hidden="true" /></span>Tambah sertifikat</Link></li>}
        </ul>
        <form className="card c5 stack" onSubmit={submit} noValidate aria-label={isNew ? "Sertifikat baru" : `Sertifikat ${index + 1}`}>
          <div className="ch" style={{ margin: 0 }}>
            <h2>{isNew ? "Sertifikat baru" : `Sertifikat ${index + 1}`}</h2>
            <span className="mu sm">{missing.length ? `Belum diisi: ${missing.join(", ")}` : "Data sudah lengkap"}</span>
          </div>
          <div className="f">
            <span className="lb">Gambar</span>
            <ImageField key={id ?? NEW} label="Gambar sertifikat" value={draft.imageUrl} onChange={(imageUrl) => change({ imageUrl })} prompt="Taruh gambar sertifikat di sini" shape="tall" sizes="500px" />
          </div>
          <Field label="Nama sertifikat" value={draft.title} onChange={(title) => change({ title })} placeholder="Sesuai yang tertulis di sertifikat" />
          <div className="two">
            <Field label="Penerbit" value={draft.issuer} onChange={(issuer) => change({ issuer })} />
            <Field label="Terbit" value={draft.issuedAt} onChange={(issuedAt) => change({ issuedAt })} placeholder="Bulan tahun" />
          </div>
          <Field label="Tautan verifikasi" type="url" value={draft.credentialUrl} onChange={(credentialUrl) => change({ credentialUrl })} placeholder="https://" hint="Boleh kosong. Tombol “Verify credential” ikut disembunyikan." />
          <div className="row spread">
            <span className="row">
              {stored ? <><button type="button" className="btn danger" onClick={() => setAsking(true)}>Hapus</button><OrderButtons name={stored.title || "sertifikat"} index={index} count={ordered.length} onMove={(to) => swap(stored, ordered[to])} /></> : null}
            </span>
            <span className="row"><SaveStatus dirty={dirty} saving={saving} clean={id ? "Tersimpan" : "Belum diisi"} /><button type="submit" className="btn ink" disabled={saving}>Simpan</button></span>
          </div>
        </form>
      </div>
      <UnsavedGuard dirty={dirty} />
      <ConfirmDialog open={asking} title={`Hapus ${stored?.title || "sertifikat ini"}?`} body="Sertifikat dan gambarnya hilang dari situs. Ini tidak bisa dibatalkan." confirmLabel="Hapus sertifikat" pending={deleting} onConfirm={remove} onClose={() => setAsking(false)} />
    </>
  );
}
