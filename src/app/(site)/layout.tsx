import { VisitTracker } from "@/components/analytics/visit-tracker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getProfile, getSeo, getSocialLinks, navigation } from "@/lib/content";
import { publicLinks } from "@/lib/utils";
import "../globals.css";

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [profile, seo, socialLinks] = await Promise.all([getProfile(), getSeo(), getSocialLinks()]);
  const sameAs = publicLinks(socialLinks).map(({ href }) => href);
  const personData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${seo.url}/#person`,
    name: profile.name,
    alternateName: [seo.siteName, "Indra Surya"],
    url: `${seo.url}/`,
    email: `mailto:${profile.email}`,
    jobTitle: profile.role,
    description: seo.description,
    knowsAbout: ["Web Development", "Frontend Development", "Next.js", "React", "TypeScript"],
    address: { "@type": "PostalAddress", addressCountry: "ID" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Universitas Jenderal Soedirman" },
    sameAs,
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <SiteHeader siteName={seo.siteName} navigation={navigation} />
      {children}
      <SiteFooter />
      <VisitTracker />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personData).replace(/</g, "\\u003c") }} />
    </>
  );
}
