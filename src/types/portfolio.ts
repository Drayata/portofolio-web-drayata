export type SocialLink = {
  label: string;
  href: string | null;
};

export type ProjectSection = {
  title: string;
  body: string;
  items?: string[];
};

export type Project = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  role: string;
  stack: string[];
  category: string;
  year: string;
  status: string;
  preview: "marketplace" | "database" | "focus";
  /** The cover: cards, the orbit and the top of the case study. */
  imageUrl?: string;
  /** Only on the case study, after the cover. */
  extraImages?: string[];
  liveUrl: string | null;
  sourceUrl: string | null;
  context: string;
  objective: string;
  responsibilities: string[];
  constraints: string[];
  approach: ProjectSection[];
  features: string[];
  decisions: ProjectSection[];
  reflection: string;
  outcome: string;
  gallery: Array<{ title: string; caption: string }>;
};

export type TimelineItem = {
  period: string;
  title: string;
  description: string;
  type: string;
};

export type Certification = {
  title: string;
  issuer: string;
  issuedAt: string;
  credentialUrl: string;
  imageUrl: string;
};

export type Profile = {
  name: string;
  monogram: string;
  role: string;
  supportingRole: string;
  location: string;
  timezone: string;
  availability: string;
  contactText: string;
  headline: string;
  description: string;
  email: string;
  about: string;
  education: string;
  exploring: readonly string[];
  heroImageUrl?: string;
  imageUrl?: string;
};

export type SkillGroup = {
  category: string;
  items: readonly string[];
};

export type Seo = {
  siteName: string;
  url: string;
  title: string;
  description: string;
  keywords: readonly string[];
  imageUrl: string;
};

/** Rows as the admin sees them: with ids, drafts included. */
export type WithId<T> = T & { id: string };
export type AdminProject = WithId<Project> & { published: boolean; firstPublishedAt: string | null };
export type SiteSettings = { hideIncompleteCertifications: boolean };

/** What every admin Server Action answers. */
export type Result<Data = void> = { ok: true; data: Data } | { ok: false; message: string };

export type SiteContent = {
  profile: Profile;
  seo: Seo;
  socialLinks: readonly SocialLink[];
  projects: readonly Project[];
  certifications: readonly Certification[];
  skills: readonly SkillGroup[];
  timeline: readonly TimelineItem[];
};
