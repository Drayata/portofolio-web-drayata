import type { Metadata } from "next";
import { signOut } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  return (
    <main className="login">
      <h1>Kamu <em>sudah masuk.</em></h1>
      <p className="mu">{admin.email}</p>
      <form action={signOut}><button className="btn" type="submit">Keluar</button></form>
    </main>
  );
}
