import { checkLink } from "@/lib/utils";
import type { Certification, Project, SiteContent } from "@/types/portfolio";

const NUMBERS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];
export const numberWord = (n: number) => NUMBERS[n] ?? String(n);
export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export const joinList = (items: readonly string[]) => new Intl.ListFormat("id-ID").format(items);

/** Skill spellings that are known to be wrong, matched exactly. */
export const SKILL_TYPOS: Readonly<Record<string, string>> = {
  PostgreeSQL: "PostgreSQL",
  Postgresql: "PostgreSQL",
  MySql: "MySQL",
  Javascript: "JavaScript",
  Typescript: "TypeScript",
  Github: "GitHub",
  NextJS: "Next.js",
  NodeJS: "Node.js",
  TailwindCSS: "Tailwind CSS",
};

/** Keep in step with certifications.is_complete in supabase/migrations, which hides rows from the public API. */
export function missingCertificateFields({ title, issuer, issuedAt }: Pick<Certification, "title" | "issuer" | "issuedAt">) {
  return [
    !title.trim() || /^Certificate title/.test(title) ? "nama" : "",
    !issuer.trim() || issuer === "Issuing organization" ? "penerbit" : "",
    !issuedAt.trim() || issuedAt === "Month year" ? "tanggal" : "",
  ].filter(Boolean);
}

/** Still holds the starter text, as opposed to being partly filled in. */
export const isSampleCertificate = ({ title, issuer, issuedAt }: Pick<Certification, "title" | "issuer" | "issuedAt">) =>
  /^Certificate title/.test(title) || issuer === "Issuing organization" || issuedAt === "Month year";

export const isWebUrl = (value: string | null | undefined) => Boolean(value && URL.canParse(value) && /^https?:$/.test(new URL(value).protocol));
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const hasCaseStudy = (project: Pick<Project, "context" | "objective" | "outcome" | "reflection">) =>
  [project.context, project.objective, project.outcome, project.reflection].every((text) => text.trim());
export const hasProjectLink = (project: Pick<Project, "liveUrl" | "sourceUrl">) => isWebUrl(project.liveUrl) || isWebUrl(project.sourceUrl);

export type AreaKey = "certificates" | "links" | "projectLinks" | "photo" | "typos" | "email" | "caseStudies" | "timeline" | "seo";
export type Issue = { area: AreaKey; title: string; detail: string; action: string; href: string };

const AREA_NAMES: Record<AreaKey, string> = {
  certificates: "sertifikat",
  links: "tautan",
  projectLinks: "demo proyek",
  photo: "foto profil",
  typos: "ejaan skill",
  email: "email",
  caseStudies: "studi kasus",
  timeline: "timeline",
  seo: "SEO dasar",
};

/** Every completeness rule lives here, so all admin screens agree on the same number. */
export function checkContent(content: SiteContent, hideIncompleteCertifications = false) {
  const { profile, seo, socialLinks, projects, certifications, skills, timeline } = content;
  const badCertificates = certifications.filter((item) => missingCertificateFields(item).length);
  const badLinks = socialLinks.filter((link) => !checkLink(link).ok);
  const noProjectLink = projects.filter((project) => !hasProjectLink(project));
  const noCaseStudy = projects.filter((project) => !hasCaseStudy(project));
  const typos = skills.flatMap(({ items }) => items.filter((item) => Object.hasOwn(SKILL_TYPOS, item)));
  const seoGaps = [seo.title.trim() ? "" : "judul", isWebUrl(seo.url) ? "" : "domain", seo.imageUrl ? "" : "gambar pratinjau"].filter(Boolean);

  // [failed, total] per area, in the order the admin should fix them.
  const areas: Record<AreaKey, [failed: number, total: number]> = {
    certificates: [badCertificates.length, certifications.length],
    links: [badLinks.length, socialLinks.length],
    projectLinks: [noProjectLink.length, projects.length],
    photo: [profile.imageUrl ? 0 : 1, 1],
    typos: [typos.length ? 1 : 0, 1],
    email: [isEmail(profile.email) ? 0 : 1, 1],
    caseStudies: [noCaseStudy.length, projects.length],
    timeline: [timeline.length ? 0 : 1, 1],
    seo: [seoGaps.length, 3],
  };

  const projectHref = (list: readonly Project[]) => {
    const [only, ...rest] = list;
    return only && !rest.length && "id" in only ? `/admin/proyek/${only.id}` : "/admin/proyek";
  };
  const whichProjects = (list: readonly Project[]) =>
    list.length === projects.length && list.length > 1 ? `Berlaku untuk ${list.length < NUMBERS.length ? `ke${numberWord(list.length)}` : `semua ${list.length}`} proyek.` : `${joinList(list.map(({ title }) => title))}.`;
  const usernames = badLinks.filter(({ href }) => href?.includes("USERNAME")).length;
  const otherLinks = badLinks.length - usernames;
  const [firstCertificate] = badCertificates;

  const describe: Record<AreaKey, () => Omit<Issue, "area">> = {
    certificates: () => ({
      title: `${capitalize(numberWord(badCertificates.length))} sertifikat ${badCertificates.every(isSampleCertificate) ? "masih contoh" : "belum lengkap"}`,
      detail: `“${firstCertificate.title || "Tanpa nama"}”${badCertificates.length > 1 ? ` dan ${numberWord(badCertificates.length - 1)} lainnya` : ""} ${hideIncompleteCertifications ? "disembunyikan dari situs" : "terlihat publik di /certifications"}.`,
      action: "Isi",
      href: "/admin/sertifikat",
    }),
    links: () => ({
      title: `${joinList(badLinks.map(({ label }) => label))} tidak muncul`,
      detail: `${capitalize([usernames ? `${numberWord(usernames)} tautan masih berisi USERNAME` : "", otherLinks ? `${numberWord(otherLinks)} alamatnya belum benar` : ""].filter(Boolean).join(", "))}.`,
      action: "Perbaiki",
      href: "/admin/profil?tab=tautan",
    }),
    projectLinks: () => ({ title: "Belum ada tautan demo atau source", detail: whichProjects(noProjectLink), action: "Lengkapi", href: projectHref(noProjectLink) }),
    photo: () => ({ title: "Foto profil kosong", detail: `Halaman About menampilkan monogram ${profile.monogram}.`, action: "Unggah", href: "/admin/profil?tab=identitas" }),
    typos: () => ({
      title: `Skill tertulis ${joinList(typos.map((item) => `“${item}”`))}`,
      detail: `Seharusnya ${joinList(typos.map((item) => SKILL_TYPOS[item]))}.`,
      action: "Koreksi",
      href: "/admin/profil?tab=skill",
    }),
    email: () => ({ title: "Email belum valid", detail: "Tombol kontak di halaman About tidak akan berfungsi.", action: "Perbaiki", href: "/admin/profil?tab=tautan" }),
    caseStudies: () => ({ title: "Studi kasus belum lengkap", detail: whichProjects(noCaseStudy), action: "Lengkapi", href: projectHref(noCaseStudy) }),
    timeline: () => ({ title: "Timeline kosong", detail: "Bagian timeline di halaman About tidak punya isi.", action: "Isi", href: "/admin/profil?tab=skill" }),
    seo: () => ({ title: "SEO dasar belum lengkap", detail: `Belum ada ${joinList(seoGaps)}.`, action: "Lengkapi", href: "/admin/profil?tab=seo" }),
  };

  const keys = Object.keys(areas) as AreaKey[];
  const total = keys.reduce((sum, key) => sum + areas[key][1], 0);
  const failed = keys.reduce((sum, key) => sum + areas[key][0], 0);
  const worst = keys.filter((key) => areas[key][0]).sort((a, b) => areas[b][0] - areas[a][0]).slice(0, 2);
  const done = keys.filter((key) => !areas[key][0] && areas[key][1]);

  return {
    total,
    passed: total - failed,
    percent: total ? Math.round(((total - failed) / total) * 100) : 100,
    issues: keys.filter((key) => areas[key][0]).map((key): Issue => ({ area: key, ...describe[key]() })),
    headline: worst.length ? `${capitalize(joinList(worst.map((key) => AREA_NAMES[key])))} paling tertinggal` : "Semua cek sudah lolos",
    summary: done.length ? `${capitalize(joinList(done.map((key) => AREA_NAMES[key])))} sudah lengkap.` : "",
  };
}
