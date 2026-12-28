// Fills an empty database from src/data/portfolio.ts. Safe to run again: it never changes existing rows.
// Run with `npm run seed` (needs Node.js 22.18 or newer).
import { createClient } from "@supabase/supabase-js";
import { certifications, profile, projects, seo, skills, socialLinks, timeline } from "../src/data/portfolio.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}
const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

async function count(table: string) {
  const { count: rows, error } = await db.from(table).select("*", { count: "exact" }).limit(1);
  if (error) throw new Error(`${table}: ${error.message}`);
  return rows ?? 0;
}

async function fill(table: string, rows: object[]) {
  if (await count(table)) return console.log(`${table}: already has data, left as is`);
  const { error } = await db.from(table).insert(rows);
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`${table}: ${rows.length} added`);
}

const ordered = <T extends object>(rows: readonly T[]) => rows.map((row, index) => ({ ...row, sort_order: index }));

// site_settings is written last. Once it exists, a table that is empty was emptied on purpose.
if (await count("site_settings")) {
  console.log("Database was seeded before. Nothing changed.");
} else {
  const { siteName, imageUrl: previewUrl, ...seoRest } = seo;
  await fill("site_seo", [{ ...seoRest, site_name: siteName, image_url: previewUrl }]);
  await fill("social_links", ordered(socialLinks));
  await fill("skill_groups", ordered(skills));
  await fill("timeline_items", ordered(timeline));
  await fill("certifications", ordered(certifications.map(({ issuedAt, credentialUrl, imageUrl: image, ...rest }) => (
    { ...rest, issued_at: issuedAt, credential_url: credentialUrl, image_url: image }
  ))));
  await fill("projects", ordered(projects.map(({ shortTitle, imageUrl: image, extraImages, liveUrl, sourceUrl, ...rest }) => (
    { ...rest, short_title: shortTitle, image_url: image ?? "", extra_images: extraImages ?? [], live_url: liveUrl, source_url: sourceUrl, published: true }
  ))));
  // Content reads treat a missing profile as "not seeded yet", so it goes in after every list.
  const { supportingRole, contactText, heroImageUrl, imageUrl, ...profileRest } = profile;
  await fill("site_profile", [{ ...profileRest, supporting_role: supportingRole, contact_text: contactText, hero_image_url: heroImageUrl ?? "", image_url: imageUrl ?? "" }]);
  await fill("site_settings", [{}]);
}
