import "server-only";
import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import * as seed from "@/data/portfolio";
import { supabaseEnv } from "@/lib/supabase/env";
import { createClient as createSessionClient } from "@/lib/supabase/server";
import type {
  AdminProject, Certification, Profile, Project, Seo, SiteSettings, SkillGroup, SocialLink, TimelineItem, WithId,
} from "@/types/portfolio";

// The only module that reads site content. Public reads use the publishable key without a session,
// so row level security keeps drafts and hidden certificates out of the shared cache.
export { navigation } from "@/data/portfolio";

export type ContentTag = "profile" | "seo" | "social-links" | "projects" | "certifications" | "skills" | "timeline";

const db = supabaseEnv && createClient(supabaseEnv.url, supabaseEnv.key, { auth: { persistSession: false, autoRefreshToken: false } });

type Query = (client: NonNullable<typeof db>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

// Cached until a save calls updateTag(tag). The hourly refresh only covers edits made outside the admin.
function read<T>(tag: ContentTag, fallback: T, query: Query): () => Promise<T> {
  if (!db || !supabaseEnv) return async () => fallback;
  return unstable_cache(
    async () => {
      let { data, error } = await query(db);
      // An empty list from a database that was never seeded must not be cached as real content.
      if (Array.isArray(data) && !data.length) {
        const seeded = await db.from("site_profile").select("id").maybeSingle();
        if (seeded.error || !seeded.data) ({ data, error } = seeded);
      }
      if (error || !data) {
        const reason = error?.message ?? "the database is empty, run `npm run seed`";
        console.error(`Could not read ${tag} from Supabase: ${reason}`);
        throw new Error(`Could not read ${tag} from Supabase.`);
      }
      return data as T;
    },
    // With the columns in the key, a release that reads a new one does not get rows cached without it.
    ["content", tag, supabaseEnv.url, JSON.stringify(COLUMNS)],
    { tags: [tag], revalidate: 3600 },
  );
}

const list = (table: string, columns: string): Query => (client) => client.from(table).select(columns).order("sort_order").order("id");
const single = (table: string, columns: string): Query => (client) => client.from(table).select(columns).maybeSingle();

const COLUMNS = {
  profile: "name, monogram, role, supportingRole:supporting_role, location, timezone, availability, contactText:contact_text, headline, description, email, about, education, exploring, heroImageUrl:hero_image_url, imageUrl:image_url",
  seo: "siteName:site_name, url, title, description, keywords, imageUrl:image_url",
  socialLinks: "label, href",
  projects: "slug, title, shortTitle:short_title, summary, role, stack, category, year, status, preview, imageUrl:image_url, extraImages:extra_images, liveUrl:live_url, sourceUrl:source_url, context, objective, responsibilities, constraints, approach, features, decisions, reflection, outcome, gallery",
  certifications: "title, issuer, issuedAt:issued_at, credentialUrl:credential_url, imageUrl:image_url",
  skills: "category, items",
  timeline: "period, title, description, type",
};

export const getProfile = read<Profile>("profile", seed.profile, single("site_profile", COLUMNS.profile));
export const getSeo = read<Seo>("seo", seed.seo, single("site_seo", COLUMNS.seo));
export const getSocialLinks = read<readonly SocialLink[]>("social-links", seed.socialLinks, list("social_links", COLUMNS.socialLinks));
export const getProjects = read<readonly Project[]>("projects", seed.projects, list("projects", COLUMNS.projects));
export const getCertifications = read<readonly Certification[]>("certifications", seed.certifications, list("certifications", COLUMNS.certifications));
export const getSkills = read<readonly SkillGroup[]>("skills", seed.skills, list("skill_groups", COLUMNS.skills));
export const getTimeline = read<readonly TimelineItem[]>("timeline", seed.timeline, list("timeline_items", COLUMNS.timeline));

// Admin reads: never cached, and made as the signed-in user so row level security decides what comes back.
function readAsAdmin<T>(name: string, query: Query): () => Promise<T> {
  return async () => {
    const { data, error } = await query(await createSessionClient());
    if (error || !data) {
      console.error(`Could not read ${name} for the admin: ${error?.message ?? "the database is empty, run `npm run seed`"}`);
      throw new Error(`Could not read ${name} for the admin.`);
    }
    return data as T;
  };
}

export const getAdminProfile = readAsAdmin<Profile>("profile", single("site_profile", COLUMNS.profile));
export const getAdminSeo = readAsAdmin<Seo>("seo", single("site_seo", COLUMNS.seo));
export const getAdminSettings = readAsAdmin<SiteSettings>("settings", single("site_settings", "hideIncompleteCertifications:hide_incomplete_certifications"));
export const getAdminSocialLinks = readAsAdmin<WithId<SocialLink>[]>("social links", list("social_links", `id, ${COLUMNS.socialLinks}`));
export const getAdminProjects = readAsAdmin<AdminProject[]>("projects", list("projects", `id, published, firstPublishedAt:first_published_at, ${COLUMNS.projects}`));
export const getAdminCertifications = readAsAdmin<WithId<Certification>[]>("certifications", list("certifications", `id, ${COLUMNS.certifications}`));
export const getAdminSkills = readAsAdmin<WithId<SkillGroup>[]>("skills", list("skill_groups", `id, ${COLUMNS.skills}`));
export const getAdminTimeline = readAsAdmin<WithId<TimelineItem>[]>("timeline", list("timeline_items", `id, ${COLUMNS.timeline}`));
