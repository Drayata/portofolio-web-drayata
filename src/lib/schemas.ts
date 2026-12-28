import { z } from "zod";
import { isWebUrl } from "@/lib/completeness";
import { DEFAULT_SHARE_IMAGE, FILE_NAME, IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_PROJECT_IMAGES, mediaFile } from "@/lib/images";
import type { Certification, Profile, Project, Seo } from "@/types/portfolio";

// Every rule for what the admin may save. Server Actions run these; the browser never decides.

const optional = (label: string, max = 200) => z.string().trim().max(max, `${label} terlalu panjang, maksimal ${max} karakter.`);
const required = (label: string, max = 200) => optional(label, max).min(1, `${label} wajib diisi.`);
const webUrl = (label: string) => optional(label, 500).refine((value) => !value || isWebUrl(value), `${label} belum valid. Awali dengan https://`);
// Either an uploaded file or a file from the public folder.
const image = z.string().max(500).refine((value) => !value || /^\/(?!\/)[\w./-]+$/.test(value) || mediaFile(value), "Gambar harus diunggah lewat halaman ini.");
const lines = (label: string, max = 300) => z.array(optional(label, max)).max(50, `${label} terlalu banyak, maksimal 50.`).transform((items) => items.filter(Boolean));
const tags = (label: string) => lines(label, 60).transform((items) => [...new Set(items)]);
const order = z.array(z.uuid()).max(200);

const section = (label: string) => z
  .array(z.object({ title: optional(`Judul ${label}`), body: optional(`Isi ${label}`, 2000), items: z.array(z.string().max(300)).max(50).optional() }))
  .max(50)
  .transform((items) => items.filter(({ title, body }) => title || body))
  .refine((items) => items.every(({ title }) => title), `Setiap ${label} perlu judul.`);

export const projectSchema = z.object({
  title: required("Judul", 120),
  shortTitle: optional("Judul pendek", 40),
  slug: z.string().trim().max(80, "Alamat halaman terlalu panjang, maksimal 80 karakter.").regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Alamat halaman hanya boleh huruf kecil, angka, dan tanda hubung."),
  summary: optional("Ringkasan", 400),
  role: optional("Peran", 120),
  status: optional("Status", 80),
  year: optional("Tahun", 40),
  stack: tags("Stack"),
  category: optional("Kategori", 40),
  preview: z.enum(["marketplace", "database", "focus"]),
  imageUrl: image,
  extraImages: z.array(image).max(MAX_PROJECT_IMAGES - 1, `Maksimal ${MAX_PROJECT_IMAGES} gambar per proyek.`).transform((urls) => urls.filter(Boolean)),
  liveUrl: webUrl("Tautan demo").nullable().transform((value) => value || null),
  sourceUrl: webUrl("Tautan source code").nullable().transform((value) => value || null),
  context: optional("Konteks", 5000),
  objective: optional("Tujuan", 5000),
  outcome: optional("Hasil", 5000),
  reflection: optional("Refleksi", 5000),
  responsibilities: lines("Tanggung jawab"),
  constraints: lines("Batasan"),
  features: lines("Fitur"),
  approach: section("langkah pendekatan"),
  decisions: section("keputusan"),
  gallery: z
    .array(z.object({ title: optional("Judul alur"), caption: optional("Keterangan alur", 2000) }))
    .max(50)
    .transform((items) => items.filter(({ title, caption }) => title || caption))
    .refine((items) => items.every(({ title }) => title), "Setiap alur utama perlu judul."),
}) satisfies z.ZodType<Project>;

export const certificationSchema = z.object({
  title: optional("Nama sertifikat"),
  issuer: optional("Penerbit"),
  issuedAt: optional("Tanggal terbit", 60),
  credentialUrl: webUrl("Tautan verifikasi"),
  imageUrl: image,
}) satisfies z.ZodType<Certification>;

export const linksSchema = z.object({
  email: z.string().trim().pipe(z.email("Email belum valid.").max(254)),
  links: z.array(z.object({
    id: z.uuid(),
    label: required("Nama tautan", 40),
    // An unfinished address may be saved: the site hides it until checkLink() accepts it.
    href: optional("Tautan", 500).nullable().transform((value) => value || null).refine((value) => !value || /^https?:/i.test(value), "Setiap tautan harus diawali https://"),
  })).max(20),
});

export const identitySchema = z.object({
  name: required("Nama", 80),
  monogram: required("Monogram", 5),
  role: required("Peran", 80),
  supportingRole: optional("Peran pendukung", 120),
  headline: required("Kalimat setelah nama", 120),
  description: required("Deskripsi halaman depan", 400),
  availability: optional("Ketersediaan", 160),
  contactText: required("Kalimat ajakan kontak", 400),
  about: required("Tentang saya", 5000),
  education: required("Pendidikan"),
  exploring: tags("Sedang dipelajari"),
  location: required("Lokasi", 80),
  timezone: required("Zona waktu", 80),
  imageUrl: image,
  heroImageUrl: image,
}) satisfies z.ZodType<Omit<Profile, "email">>;

export const skillsSchema = z.object({
  skills: z.array(z.object({ id: z.uuid(), category: required("Nama grup skill", 60), items: tags("Skill") })).max(20)
    .refine((groups) => groups.every(({ items }) => items.length), "Isi minimal satu skill di setiap grup, atau hapus grupnya."),
  timeline: z.array(z.object({
    id: z.uuid(),
    period: required("Periode timeline", 60),
    title: required("Judul timeline", 120),
    description: optional("Penjelasan timeline", 600),
    type: optional("Jenis timeline", 40),
  })).max(50),
});

export const seoSchema = z.object({
  siteName: required("Nama situs", 40),
  title: required("Judul di Google", 120),
  description: required("Deskripsi di Google", 320),
  // Pages append their path to this address, so only the origin is kept.
  url: required("Domain utama").refine(isWebUrl, "Domain utama belum valid. Awali dengan https://").transform((value) => new URL(value).origin),
  keywords: tags("Kata kunci"),
  imageUrl: image.transform((value) => value || DEFAULT_SHARE_IMAGE),
}) satisfies z.ZodType<Seo>;

export const idSchema = z.object({ id: z.uuid() });
export const orderSchema = z.object({ table: z.enum(["projects", "certifications"]), ids: order });
export const uploadSchema = z.object({
  type: z.enum(Object.keys(IMAGE_TYPES) as [keyof typeof IMAGE_TYPES], "Pakai gambar JPG, PNG, WebP, atau AVIF."),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES, "Ukuran gambar maksimal 5 MB."),
});
export const uploadedSchema = z.object({ name: z.string().regex(FILE_NAME) });
