"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import { revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import type { ContentTag } from "@/lib/content";
import { IMAGE_TYPES, imageType, MAX_IMAGE_BYTES, mediaFile } from "@/lib/images";
import {
  certificationSchema, idSchema, identitySchema, linksSchema, orderSchema, projectSchema, seoSchema, skillsSchema, uploadedSchema, uploadSchema,
} from "@/lib/schemas";
import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/portfolio";

// Each export is a public endpoint, so each one goes through run(): admin check, validation, then the write.
// Writes use the signed-in session, which means row level security checks the admin once more.

/** An expected problem whose message is safe and useful to show. */
class Refused extends Error {}

async function run<Schema extends z.ZodType, Data>(
  schema: Schema, input: unknown, affected: readonly ContentTag[], work: (data: z.output<Schema>, db: SupabaseClient) => Promise<Data>,
): Promise<Result<Data>> {
  try {
    if (!(await getAdmin())) return { ok: false, message: "Sesi sudah berakhir. Masuk lagi di tab baru, lalu simpan lagi di sini." };
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    try {
      return { ok: true, data: await work(parsed.data, await createClient()) };
    } finally {
      // Also after a failure: a save that touches two tables may have changed the first.
      affected.forEach((tag) => updateTag(tag));
      // A visitor's page that read the old rows just before this save can still enter the cache just after it.
      // Clearing once more when such a render has finished keeps it from staying there for an hour.
      if (affected.length) {
        after(async () => {
          await setTimeout(3000);
          affected.forEach((tag) => revalidateTag(tag, { expire: 0 }));
        });
      }
    }
  } catch (error) {
    if (error instanceof Refused) return { ok: false, message: error.message };
    console.error("Admin save failed:", error);
    return { ok: false, message: "Gagal menyimpan. Periksa koneksi lalu coba lagi." };
  }
}

type Reply<Row> = { data: Row | null; error: { code?: string; message: string } | null };

/** Returns the row, or explains why there is none. An update that matches nothing is not an error for the database. */
function rowOf<Row>({ data, error }: Reply<Row>): Row {
  if (error?.code === "23505") throw new Refused("Alamat halaman itu sudah dipakai proyek lain.");
  if (error?.message.includes("slug is locked")) throw new Refused("Alamat halaman terkunci karena proyek ini pernah tampil.");
  if (error) throw new Error(error.message);
  if (!data) throw new Refused("Data ini sudah tidak ada. Muat ulang halaman.");
  return data;
}

function check({ error }: { error: { message: string } | null }) {
  if (error) throw new Error(error.message);
}

/** siteName -> site_name, the only difference between the app's field names and the columns. */
const toRow = (data: object) => Object.fromEntries(Object.entries(data).map(([key, value]) => [key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`), value]));

/** Deletes images that nothing uses any more. The save has already succeeded, so a failure is only logged. */
async function removeImages(db: SupabaseClient, before: ReadonlyArray<string | null>, after: ReadonlyArray<string | undefined> = []) {
  const unused = before.filter((url) => !after.includes(url ?? "")).flatMap((url) => mediaFile(url) ?? []);
  if (!unused.length) return;
  const { error } = await db.storage.from("media").remove(unused);
  if (error) console.error("Could not delete old images:", error.message);
}

async function nextOrder(db: SupabaseClient, table: string) {
  const { data, error } = await db.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1);
  if (error) throw new Error(error.message);
  return data.length ? data[0].sort_order + 1 : 0;
}

// Projects and certificates ---------------------------------------------------

type ItemImages = { image_url: string; extra_images?: string[] };
const imageColumns = (table: string) => (table === "projects" ? "image_url, extra_images" : "image_url");
const imagesOf = (row: ItemImages) => [row.image_url, ...(row.extra_images ?? [])];

/** Adds a row when id is null, otherwise updates it. Returns the cleaned values, so the form shows what was stored. */
async function saveItem<Data extends { imageUrl: string; extraImages?: string[] }>(db: SupabaseClient, table: string, id: string | null, data: Data): Promise<Data & { id: string }> {
  if (!id) {
    const added = rowOf(await db.from(table).insert({ ...toRow(data), sort_order: await nextOrder(db, table) }).select("id").single<{ id: string }>());
    return { ...data, id: added.id };
  }
  const old = rowOf(await db.from(table).select(imageColumns(table)).eq("id", id).maybeSingle<ItemImages>());
  rowOf(await db.from(table).update(toRow(data)).eq("id", id).select("id").maybeSingle());
  await removeImages(db, imagesOf(old), [data.imageUrl, ...(data.extraImages ?? [])]);
  return { ...data, id };
}

async function deleteItem(db: SupabaseClient, table: string, id: string) {
  const old = rowOf(await db.from(table).delete().eq("id", id).select(imageColumns(table)).maybeSingle<ItemImages>());
  await removeImages(db, imagesOf(old));
}

export async function saveProject(id: string | null, input: unknown) {
  return run(z.object({ id: z.uuid().nullable(), data: projectSchema }), { id, data: input }, ["projects"], ({ id, data }, db) => saveItem(db, "projects", id, data));
}

export async function setProjectPublished(id: string, published: boolean) {
  return run(idSchema.extend({ published: z.boolean() }), { id, published }, ["projects"], async (data, db) => {
    rowOf(await db.from("projects").update({ published: data.published }).eq("id", data.id).select("id").maybeSingle());
  });
}

export async function deleteProject(id: string) {
  return run(idSchema, { id }, ["projects"], (data, db) => deleteItem(db, "projects", data.id));
}

export async function saveCertification(id: string | null, input: unknown) {
  return run(z.object({ id: z.uuid().nullable(), data: certificationSchema }), { id, data: input }, ["certifications"], ({ id, data }, db) => saveItem(db, "certifications", id, data));
}

export async function deleteCertification(id: string) {
  return run(idSchema, { id }, ["certifications"], (data, db) => deleteItem(db, "certifications", data.id));
}

export async function setHideIncomplete(hide: boolean) {
  return run(z.object({ hide: z.boolean() }), { hide }, ["certifications"], async (data, db) => {
    rowOf(await db.from("site_settings").update({ hide_incomplete_certifications: data.hide }).eq("id", 1).select("id").maybeSingle());
  });
}

export async function reorder(table: "projects" | "certifications", ids: string[]) {
  return run(orderSchema, { table, ids }, [table === "projects" ? "projects" : "certifications"], async (data, db) => {
    const rows = rowOf(await db.from(data.table).select("id, sort_order"));
    const current = new Map(rows.map((row) => [row.id as string, row.sort_order as number]));
    if (rows.length !== data.ids.length || new Set(data.ids).size !== rows.length || data.ids.some((id) => !current.has(id))) {
      throw new Refused("Daftarnya sudah berubah di tempat lain. Muat ulang halaman.");
    }
    const moved = data.ids.flatMap((id, index) => (current.get(id) === index ? [] : [db.from(data.table).update({ sort_order: index }).eq("id", id)]));
    (await Promise.all(moved)).forEach(check);
  });
}

// Profile and site ------------------------------------------------------------

/** Makes the table match the list: one upsert, which is all or nothing, then the rows that were removed. */
async function saveList(db: SupabaseClient, table: string, rows: ReadonlyArray<{ id: string }>) {
  if (rows.length) check(await db.from(table).upsert(rows.map((row, index) => ({ ...toRow(row), sort_order: index }))));
  check(await db.from(table).delete().not("id", "in", `(${rows.map(({ id }) => id).join(",")})`));
}

export async function saveLinks(input: unknown) {
  return run(linksSchema, input, ["social-links", "profile"], async (data, db) => {
    if (data.links.length) check(await db.from("social_links").upsert(data.links.map((link, index) => ({ ...link, sort_order: index }))));
    rowOf(await db.from("site_profile").update({ email: data.email }).eq("id", 1).select("id").maybeSingle());
    return data;
  });
}

export async function saveIdentity(input: unknown) {
  return run(identitySchema, input, ["profile"], async (data, db) => {
    const old = rowOf(await db.from("site_profile").select("image_url, hero_image_url").eq("id", 1).maybeSingle<{ image_url: string; hero_image_url: string }>());
    rowOf(await db.from("site_profile").update(toRow(data)).eq("id", 1).select("id").maybeSingle());
    await removeImages(db, [old.image_url, old.hero_image_url], [data.imageUrl, data.heroImageUrl]);
    return data;
  });
}

export async function saveSkills(input: unknown) {
  return run(skillsSchema, input, ["skills", "timeline"], async (data, db) => {
    await saveList(db, "skill_groups", data.skills);
    await saveList(db, "timeline_items", data.timeline);
    return data;
  });
}

export async function saveSeo(input: unknown) {
  return run(seoSchema, input, ["seo"], async (data, db) => {
    const old = rowOf(await db.from("site_seo").select("image_url").eq("id", 1).maybeSingle<{ image_url: string }>());
    rowOf(await db.from("site_seo").update(toRow(data)).eq("id", 1).select("id").maybeSingle());
    await removeImages(db, [old.image_url], [data.imageUrl]);
    return data;
  });
}

// Images ----------------------------------------------------------------------
// The browser sends the file straight to storage with a one-time token: hosts such as Vercel cap request bodies below 5 MB.

export async function startUpload(input: { type: string; size: number }) {
  return run(uploadSchema, input, [], async ({ type }, db) => {
    const name = `${randomUUID()}.${IMAGE_TYPES[type]}`;
    const { data, error } = await db.storage.from("media").createSignedUploadUrl(name);
    if (error) throw new Error(error.message);
    return { name, token: data.token };
  });
}

/** Checks what was really uploaded and only then hands out its address. */
export async function finishUpload(name: string) {
  return run(uploadedSchema, { name }, [], async (input, db) => {
    const media = db.storage.from("media");
    const { data: file, error } = await media.download(input.name);
    if (error) throw new Error(error.message);
    const type = imageType(new Uint8Array(await file.slice(0, 64).arrayBuffer()));
    if (!type || !input.name.endsWith(`.${IMAGE_TYPES[type]}`) || file.size > MAX_IMAGE_BYTES) {
      check(await media.remove([input.name]));
      throw new Refused("Isi file ini bukan gambar JPG, PNG, WebP, atau AVIF yang valid.");
    }
    return media.getPublicUrl(input.name).data.publicUrl;
  });
}
