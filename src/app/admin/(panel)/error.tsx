"use client";

export default function PanelError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="card blank" style={{ marginTop: 38 }}>
      <p>Data belum bisa dimuat.</p>
      <p className="mu">Periksa koneksi ke Supabase, lalu coba lagi. Rinciannya ada di log server.</p>
      <button type="button" className="btn ink" onClick={() => retry()}>Coba lagi</button>
    </div>
  );
}
