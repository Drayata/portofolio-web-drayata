import Link from "next/link";

export default function PanelNotFound() {
  return (
    <div className="card blank" style={{ marginTop: 38 }}>
      <p>Tidak ketemu.</p>
      <p className="mu">Proyek ini mungkin sudah dihapus.</p>
      <Link className="btn ink" href="/admin/proyek">Semua proyek</Link>
    </div>
  );
}
