import "server-only";
import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import * as seed from "@/data/portfolio";
import { supabaseEnv } from "@/lib/supabase/env";
import type { Certification, Profile, Project, Seo, SkillGroup, SocialLink, TimelineItem } from "@/types/portfolio";

// The only module that reads public site content. It uses the publishable key without a session,
// so row level security keeps drafts and hidden certificates out of the shared cache.
export { navigation } from "@/data/portfolio";

type ContentTag = "profile" | "seo" | "social-links" | "projects" | "certifications" | "skills" | "timeline";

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
    ["content", tag, supabaseEnv.url],
    { tags: [tag], revalidate: 3600 },
  );
}

const list = (table: string, columns: string): Query => (client) => client.from(table).select(columns).order("sort_order").order("id");
const single = (table: string, columns: string): Query => (client) => client.from(table).select(columns).maybeSingle();

export const getProfile = read<Profile>("profile", seed.profile, single("site_profile",
  "name, monogram, role, supportingRole:supporting_role, location, timezone, availability, headline, description, email, about, education, exploring, heroImageUrl:hero_image_url, imageUrl:image_url"));

export const getSeo = read<Seo>("seo", seed.seo, single("site_seo", "siteName:site_name, url, title, description, keywords"));

export const getSocialLinks = read<readonly SocialLink[]>("social-links", seed.socialLinks, list("social_links", "label, href"));

export const getProjects = read<readonly Project[]>("projects", seed.projects, list("projects",
  "slug, title, shortTitle:short_title, summary, role, stack, year, status, preview, imageUrl:image_url, liveUrl:live_url, sourceUrl:source_url, context, objective, responsibilities, constraints, approach, features, decisions, reflection, outcome, gallery"));

export const getCertifications = read<readonly Certification[]>("certifications", seed.certifications, list("certifications",
  "title, issuer, issuedAt:issued_at, credentialUrl:credential_url, imageUrl:image_url"));

export const getSkills = read<readonly SkillGroup[]>("skills", seed.skills, list("skill_groups", "category, items"));

export const getTimeline = read<readonly TimelineItem[]>("timeline", seed.timeline, list("timeline_items", "period, title, description, type"));
