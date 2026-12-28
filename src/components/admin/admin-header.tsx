import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { ThemeButton } from "./theme-button";

export function AdminHeader({ email }: { email: string }) {
  return (
    <header className="top">
      <Link href="/admin" className="word" aria-label="Drayata, dashboard admin">
        <span>Drayata<sup aria-hidden="true">°</sup></span><small>Admin</small>
      </Link>
      <div className="row">
        {/* A new tab is a full page load, which keeps admin styles out of the public site. */}
        <a className="btn only-wide" href="/" target="_blank">Lihat situs <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" /></a>
        <ThemeButton className="btn icon only-phone"><span className="sr">Ganti tema</span></ThemeButton>
        <button type="button" className="avatar" popoverTarget="account" aria-label="Akun ISA">ISA</button>
        <div className="account" id="account" popover="auto">
          <p className="mu sm">Masuk sebagai<br /><b>{email}</b></p>
          <form action={signOut}><button className="btn" type="submit">Keluar</button></form>
        </div>
      </div>
    </header>
  );
}
