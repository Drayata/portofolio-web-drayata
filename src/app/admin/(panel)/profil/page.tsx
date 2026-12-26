import type { Metadata } from "next";
import { IdentityForm, LinksForm, SeoForm, SkillsForm } from "@/components/admin/profile-forms";
import { requireAdmin } from "@/lib/auth";
import { getAdminProfile, getAdminSeo, getAdminSkills, getAdminSocialLinks, getAdminTimeline } from "@/lib/content";

export const metadata: Metadata = { title: "Profil & situs" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  await requireAdmin();
  const { tab } = await searchParams;
  if (tab === "identitas") return <IdentityForm source={await getAdminProfile()} />;
  if (tab === "skill") {
    const [skills, timeline] = await Promise.all([getAdminSkills(), getAdminTimeline()]);
    return <SkillsForm source={{ skills, timeline }} />;
  }
  if (tab === "seo") return <SeoForm source={await getAdminSeo()} />;
  const [links, { email }] = await Promise.all([getAdminSocialLinks(), getAdminProfile()]);
  return <LinksForm source={{ links, email }} />;
}
