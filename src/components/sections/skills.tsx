import { getSkills } from "@/lib/content";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export async function Skills() {
  const skills = await getSkills();
  return (
    <section id="skills" className="container" aria-labelledby="skills-heading">
      <div className="skills-panel">
        <SectionHeading id="skills-heading" title="A practical toolkit, still expanding." />
        {skills.map((group) => (
          <Reveal key={group.category} className="skill-row">
            <h3>{group.category}</h3>
            <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
