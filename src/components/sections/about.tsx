import Image from "next/image";
import { getProfile } from "@/lib/content";

export async function About() {
  const profile = await getProfile();
  return (
    <section className="container page" aria-labelledby="about-heading">
      <div className="about-grid">
        <div>
          <h1 id="about-heading" className="page-title">Curiosity, <em>made concrete.</em></h1>
          <p className="about-text">{profile.about}</p>
        </div>
        <div className="portrait">
          {profile.imageUrl ? <Image src={profile.imageUrl} alt={`Portrait of ${profile.name}`} fill sizes="(max-width: 767px) 100vw, 480px" preload /> : <span role="img" aria-label={`Monogram of ${profile.name}`}>{profile.monogram}</span>}
        </div>
      </div>
      <dl className="facts">
        <div><dt>Education</dt><dd>{profile.education}</dd></div>
        <div><dt>Based in</dt><dd>{profile.location}, {profile.timezone}</dd></div>
        <div><dt>Exploring</dt><dd>{profile.exploring.join(", ")}</dd></div>
      </dl>
    </section>
  );
}
