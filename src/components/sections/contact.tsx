import { ArrowUpRight, Mail } from "lucide-react";
import { getProfile, getSocialLinks } from "@/lib/content";
import { publicLinks } from "@/lib/utils";
import { CopyEmail } from "@/components/ui/copy-email";
import { Reveal } from "@/components/ui/reveal";

export async function Contact() {
  const [profile, socialLinks] = await Promise.all([getProfile(), getSocialLinks()]);
  return (
    <section id="contact" className="section contact-section container" aria-labelledby="contact-heading">
      <Reveal>
        <div className="contact-panel">
          <h2 id="contact-heading">Have an opportunity or an interesting problem? <em>Let’s talk.</em></h2>
          <p>I’m open to internship and junior web development roles where careful frontend work and thoughtful engineering matter.</p>
          <div className="actions">
            <a href={`mailto:${profile.email}`} className="button button-primary" data-channel="Email"><Mail size={17} aria-hidden="true" /> Email me</a>
            <CopyEmail email={profile.email} />
          </div>
          <a className="contact-email" data-channel="Email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="social-row">
            {publicLinks(socialLinks).map((link) => <a key={link.label} data-channel={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={15} aria-hidden="true" /></a>)}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
