"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { finishUpload, startUpload } from "@/app/admin/(panel)/actions";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/images";
import { shrinkImage } from "@/lib/shrink-image";
import { supabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

type ImageFieldProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** Shown while there is no image. */
  prompt: string;
  shape?: "portrait" | "tall" | "wide";
  /** What "remove" goes back to, when that is not an empty value. */
  fallback?: string;
  /** What a large image is saved as. Share images stay JPEG, because not every app that shows a link reads WebP. */
  format?: "image/webp" | "image/jpeg";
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
async function upload(file: File, format: "image/webp" | "image/jpeg") {
  if (!Object.hasOwn(IMAGE_TYPES, file.type)) throw new UploadError("Pakai gambar JPG, PNG, WebP, atau AVIF.");
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError(`Ukuran gambar ${(file.size / 1024 / 1024).toFixed(1).replace(".", ",")} MB. Maksimal 5 MB.`);
  if (!supabaseEnv) throw new UploadError("Supabase belum diatur.");
  const image = await shrinkImage(file, format);
  const start = await startUpload({ type: image.type, size: image.size });
  if (!start.ok) throw new UploadError(start.message);
  const media = await mediaBucket(supabaseEnv);
  const { error } = await media.uploadToSignedUrl(start.data.name, start.data.token, image, { cacheControl: "31536000" });
  if (error) throw error;
  const done = await finishUpload(start.data.name);
  if (!done.ok) throw new UploadError(done.message);
  return done.data;
}

export function ImageField({ label, value, onChange, prompt, shape, fallback = "", format = "image/webp" }: ImageFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const mounted = useRef(false);
  // An upload takes a while, and in a list the other images may have changed by the time it ends.
  const latest = useRef(onChange);
  useEffect(() => { latest.current = onChange; });
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function choose(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const url = await upload(file, format);
      // The form may show another record by now.
      if (mounted.current) latest.current(url);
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
        {/* unoptimized here and in the other admin previews: straight from storage, without the 7 seconds Next.js allows for a download. */}
        {value ? <Image src={value} alt={`${label} saat ini`} fill unoptimized /> : <span>{prompt}</span>}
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
