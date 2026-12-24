import type { Metadata } from "next";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Skills } from "@/components/sections/skills";
import { Timeline } from "@/components/sections/timeline";
import { profile, seo } from "@/data/portfolio";

const title = "About";
const description = `About ${profile.name} (Drayata), ${profile.role} from Indonesia: background, skills, learning path, and contact details.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { siteName: seo.siteName, title, description, url: "/about", images: ["/opengraph-image.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
};

export default function AboutPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${seo.url}/about`,
    name: `${title} — ${profile.name}`,
    mainEntity: { "@id": `${seo.url}/#person` },
  };

  return (
    <main id="main-content">
      <About />
      <Skills />
      <Timeline />
      <Contact />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    </main>
  );
}
