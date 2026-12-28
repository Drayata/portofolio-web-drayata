// Shared by the upload field in the browser and the checks on the server.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** The cover included. The database holds the same limit. */
export const MAX_PROJECT_IMAGES = 5;
export const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" } as const;
export const DEFAULT_SHARE_IMAGE = "/opengraph-image.png";
const MEDIA_PATH = "/storage/v1/object/public/media/";
export const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/;

/** The file name inside our own bucket, or null for any other address. */
export function mediaFile(url: string | null | undefined) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || !base) return null;
  const prefix = `${new URL(base).origin}${MEDIA_PATH}`;
  const name = url.startsWith(prefix) ? url.slice(prefix.length) : "";
  return FILE_NAME.test(name) ? name : null;
}

/** Reads the real type from the first bytes, because a file name or header can claim anything. */
export function imageType(bytes: Uint8Array): keyof typeof IMAGE_TYPES | null {
  const text = String.fromCharCode(...bytes.slice(0, 64));
  if (text.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (text.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP") return "image/webp";
  if (text.slice(4, 8) === "ftyp" && /avi[fs]/.test(text.slice(8))) return "image/avif";
  return null;
}
