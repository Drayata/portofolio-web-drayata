import { Hero } from "@/components/sections/hero";
import { Work } from "@/components/sections/work";
import { getProfile, getSeo } from "@/lib/content";

export default async function Home() {
  const [profile, seo] = await Promise.all([getProfile(), getSeo()]);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: seo.siteName,
    alternateName: [profile.name, "Drayata Portfolio", `Portofolio ${profile.name}`],
    url: `${seo.url}/`,
    inLanguage: "en",
    author: { "@id": `${seo.url}/#person` },
  };

  return (
    <main id="main-content">
      <Hero />
      <Work />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    </main>
  );
}
