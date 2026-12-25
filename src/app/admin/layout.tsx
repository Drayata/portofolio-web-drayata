import type { Metadata } from "next";
import { cookies } from "next/headers";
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

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = (await cookies()).get("admin-theme")?.value === "dark" ? "dark" : "light";
  return <div className="ad" lang="id" data-theme={theme}>{children}</div>;
}
