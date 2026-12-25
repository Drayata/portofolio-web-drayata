import type { Metadata } from "next";
import { ArrowUpRight, Award } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { getCertifications, getProfile, getSeo } from "@/lib/content";

const title = "Certifications";

export async function generateMetadata(): Promise<Metadata> {
  const [profile, seo] = await Promise.all([getProfile(), getSeo()]);
  const description = `Certifications and completed courses of ${profile.name} (Drayata), ${profile.role} from Indonesia.`;
  return {
    title,
    description,
    alternates: { canonical: "/certifications" },
    openGraph: { siteName: seo.siteName, title, description, url: "/certifications", images: ["/opengraph-image.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  };
}

export default async function CertificationsPage() {
  const certifications = await getCertifications();
  return (
    <main id="main-content" className="container page">
      <header className="page-intro">
        <h1 className="page-title">Certifications, <em>earned by studying.</em></h1>
        <p>Certificates from the courses and programs I’ve completed. Select one to see it at full size.</p>
      </header>
      {certifications.length ? (
        <ul className="certificate-grid">
          {certifications.map((certificate, index) => (
            <li key={`${certificate.title}-${index}`}>
              <Reveal>
                <article className="certificate-card">
                  {certificate.imageUrl ? (
                    <a className="certificate-image" href={certificate.imageUrl} target="_blank" rel="noreferrer">
                      <Image src={certificate.imageUrl} alt={`${certificate.title} certificate, open full size`} fill sizes="(max-width: 767px) 100vw, 700px" />
                    </a>
                  ) : (
                    <div className="certificate-image certificate-placeholder" aria-hidden="true"><Award strokeWidth={1} /></div>
                  )}
                  <div className="certificate-body">
                    <h2>{certificate.title}</h2>
                    <p>{certificate.issuer}</p>
                    <p className="certificate-date">{certificate.issuedAt}</p>
                    {certificate.credentialUrl ? (
                      <a className="text-link" href={certificate.credentialUrl} target="_blank" rel="noreferrer" aria-label={`Verify credential: ${certificate.title}`}>
                        Verify credential <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No certificates published yet.</p>
      )}
    </main>
  );
}
