import { getTimeline } from "@/lib/content";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export async function Timeline() {
  const timeline = await getTimeline();
  return (
    <section className="section container" aria-labelledby="timeline-heading">
      <SectionHeading id="timeline-heading" title="Building depth through practice." />
      <ol className="timeline">
        {timeline.map((item) => (
          <li key={item.title}>
            <Reveal className="timeline-item">
              <p>{item.period}</p>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
