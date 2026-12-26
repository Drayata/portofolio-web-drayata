"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { finishUpload, startUpload } from "@/app/admin/(panel)/actions";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/images";
import { supabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type ImageFieldProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** Shown while there is no image. */
  prompt: string;
  shape?: "portrait" | "tall" | "wide";
  sizes: string;
  /** What "remove" goes back to, when that is not an empty value. */
  fallback?: string;
};

let bucket: Promise<ReturnType<SupabaseClient["storage"]["from"]>> | undefined;

/** One client for the whole visit, loaded the first time a file is chosen. */
function mediaBucket({ url, key }: NonNullable<typeof supabaseEnv>) {
  bucket ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).storage.from("media"));
  bucket.catch(() => { bucket = undefined; });
  return bucket;
}

class UploadError extends Error {}

/** Uploads as soon as a file is chosen; the new address is stored when the form is saved. */
// shortcut: an image that is uploaded but never saved stays in the bucket, add a cleanup job if storage fills up.
async function upload(file: File) {
  if (!Object.hasOwn(IMAGE_TYPES, file.type)) throw new UploadError("Pakai gambar JPG, PNG, WebP, atau AVIF.");
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError(`Ukuran gambar ${(file.size / 1024 / 1024).toFixed(1).replace(".", ",")} MB. Maksimal 5 MB.`);
  if (!supabaseEnv) throw new UploadError("Supabase belum diatur.");
  const start = await startUpload({ type: file.type, size: file.size });
  if (!start.ok) throw new UploadError(start.message);
  const media = await mediaBucket(supabaseEnv);
  const { error } = await media.uploadToSignedUrl(start.data.name, start.data.token, file, { cacheControl: "31536000" });
  if (error) throw error;
  const done = await finishUpload(start.data.name);
  if (!done.ok) throw new UploadError(done.message);
  return done.data;
}

export function ImageField({ label, value, onChange, prompt, shape, sizes, fallback = "" }: ImageFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function choose(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const url = await upload(file);
      // The form may show another record by now.
      if (mounted.current) onChange(url);
    } catch (reason) {
      if (mounted.current) setError(reason instanceof UploadError ? reason.message : "Gambar gagal diunggah. Periksa koneksi lalu coba lagi.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  const drag = (event: DragEvent, inside: boolean) => { event.preventDefault(); setOver(inside); };

  return (
    <div className="f">
      <label
        className={cn("drop", shape, over && "over", busy && "busy")}
        onDragOver={(event) => drag(event, true)}
        onDragLeave={(event) => drag(event, false)}
        onDrop={(event) => { drag(event, false); void choose(event.dataTransfer.files[0]); }}
      >
        <input
          type="file"
          className="sr"
          accept={Object.keys(IMAGE_TYPES).join(",")}
          aria-label={`${value ? "Ganti" : "Unggah"} ${label.toLowerCase()}`}
          aria-disabled={busy}
          onClick={(event) => { if (busy) event.preventDefault(); }}
          onChange={(event) => { void choose(event.target.files?.[0]); event.target.value = ""; }}
        />
        {value ? <Image src={value} alt={`${label} saat ini`} fill sizes={sizes} /> : <span>{prompt}</span>}
        {busy ? <span className="chip">Mengunggah…</span> : null}
      </label>
      <div className="row drop-info">
        <small className="gx">JPG, PNG, WebP, atau AVIF. Maksimal 5 MB.</small>
        {value && value !== fallback ? <button type="button" className="btn small" disabled={busy} onClick={() => onChange(fallback)}>{fallback ? "Pakai gambar bawaan" : "Hapus gambar"}</button> : null}
      </div>
      <span className="sr" role="status">{busy ? "Mengunggah gambar" : ""}</span>
      <p className="field-error" role="alert">{error}</p>
    </div>
  );
}
