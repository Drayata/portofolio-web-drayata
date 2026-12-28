import { ArrowDown, ArrowUpRight, Award, UserRound } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { OrbitScene, type OrbitLabel } from "@/components/ui/orbit-scene";
import { getProfile, getProjects, getSkills } from "@/lib/content";

/** The orbit paints CSS backgrounds, so it needs the address of the small optimized copy. */
const orbitImage = (src: string) => getImageProps({ src, alt: "", width: 256, height: 128 }).props.src;

export async function Hero() {
  const [profile, projects, skills] = await Promise.all([getProfile(), getProjects(), getSkills()]);
  const labels = [0, 1, 2].flatMap<OrbitLabel>((index) => {
    const project = projects[index];
    const group = skills[index];
    return [
      ...(project ? [{ title: project.shortTitle || project.title, detail: project.stack.slice(0, 2).join(", "), kind: "project" as const }] : []),
      ...(group ? [{ title: group.category, detail: group.items.slice(0, 2).join(", "), kind: "skill" as const }] : []),
    ];
  });

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">
          <span>{profile.name}</span> <em>{profile.headline}</em>
        </h1>
        <p>{profile.description}</p>
        <div className="actions">
          <a href="#work" className="button button-primary">View projects <ArrowDown size={16} aria-hidden="true" /></a>
          <Link href="/about#contact" className="button button-secondary">Contact me</Link>
        </div>
      </div>

      <OrbitScene labels={labels} images={projects.slice(0, 3).map((project) => (project.imageUrl ? orbitImage(project.imageUrl) : `/orbit/${project.preview}.webp`))} figureUrl={profile.heroImageUrl} />

      <svg className="hero-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M208 366C208 540 290 662 480 662" />
        <path d="M1228 470C1228 600 1150 690 960 690" />
      </svg>

      <Link href="/about" className="hero-card hero-card-left">
        <span className="hero-card-icon"><UserRound size={16} aria-hidden="true" /></span>
        <b>Who I am</b>
        <span>Background, skills, and contact.</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
      <Link href="/certifications" className="hero-card hero-card-right">
        <span className="hero-card-icon"><Award size={16} aria-hidden="true" /></span>
        <b>Certifications</b>
        <span>Courses and programs.</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>

      <p className="hero-note hero-note-left">{profile.availability}</p>
      <p className="hero-note hero-note-right">{profile.location}<br />{profile.timezone}</p>
    </section>
  );
}
