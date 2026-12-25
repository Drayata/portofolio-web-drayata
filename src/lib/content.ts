import "server-only";
import * as seed from "@/data/portfolio";
import type { Certification, Profile, Project, Seo, SkillGroup, SocialLink, TimelineItem } from "@/types/portfolio";

// The only module that reads site content. Getters are async so a database can replace the seed file without touching callers.
export { navigation } from "@/data/portfolio";

export async function getProfile(): Promise<Profile> {
  return seed.profile;
}

export async function getSocialLinks(): Promise<readonly SocialLink[]> {
  return seed.socialLinks;
}

export async function getSeo(): Promise<Seo> {
  return seed.seo;
}

export async function getProjects(): Promise<readonly Project[]> {
  return seed.projects;
}

export async function getCertifications(): Promise<readonly Certification[]> {
  return seed.certifications;
}

export async function getSkills(): Promise<readonly SkillGroup[]> {
  return seed.skills;
}

export async function getTimeline(): Promise<readonly TimelineItem[]> {
  return seed.timeline;
}
