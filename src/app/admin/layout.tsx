import type { Metadata } from "next";
import "./admin.css";

// Never prerender: every admin response depends on who is signed in.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Admin Drayata", template: "%s | Admin Drayata" },
  description: null,
  keywords: null,
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="ad" lang="id">{children}</div>;
}
