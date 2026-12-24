import { Hero } from "@/components/sections/hero";
import { Work } from "@/components/sections/work";
import { profile, seo } from "@/data/portfolio";

export default function Home() {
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
