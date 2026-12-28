import Link from "next/link";
import { getProfile, navigation } from "@/lib/content";

export async function SiteFooter() {
  const profile = await getProfile();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-name">{profile.name}</p>
          <p className="muted">Drayata · Portofolio Web Developer Indonesia. Designed and built with care.</p>
        </div>
        <nav aria-label="Footer navigation">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="footer-meta">© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  );
}
