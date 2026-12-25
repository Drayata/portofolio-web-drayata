import { AdminHeader } from "@/components/admin/admin-header";
import { AdminNav } from "@/components/admin/admin-nav";
import { Toaster } from "@/components/admin/toast";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();
  return (
    <>
      <a className="skip" href="#isi">Langsung ke isi</a>
      <div className="wrap">
        <AdminHeader email={admin.email} />
        <AdminNav />
        <main id="isi" tabIndex={-1}>{children}</main>
      </div>
      <Toaster />
    </>
  );
}
