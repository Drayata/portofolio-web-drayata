"use client";

import { Award, ChartColumn, Folder, LayoutGrid, Link2, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeButton } from "./theme-button";

const MAIN = [
  { href: "/admin", label: "Dashboard", Icon: LayoutGrid },
  { href: "/admin/trafik", label: "Trafik", Icon: ChartColumn },
  { href: "/admin/proyek", label: "Proyek", Icon: Folder },
  { href: "/admin/sertifikat", label: "Sertifikat", Icon: Award },
  { href: "/admin/profil", label: "Profil & situs", Icon: UserRound },
];
const QUICK = [
  { href: "/admin/proyek/baru", label: "Tambah proyek", Icon: Plus },
  { href: "/admin/profil?tab=tautan", label: "Tautan sosial", Icon: Link2 },
];

export function AdminNav() {
  const pathname = usePathname();
  const item = ({ href, label, Icon }: (typeof MAIN)[number]) => (
    <li key={href}>
      <Link href={href} aria-current={href === pathname ? "page" : undefined}>
        <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
        <span className="tip">{label}</span>
      </Link>
    </li>
  );

  return (
    <nav className="nav" aria-label="Menu admin">
      <ul>{MAIN.map(item)}</ul>
      <ul className="only-wide">{QUICK.map(item)}</ul>
      <ul className="only-wide"><li><ThemeButton><span className="tip">Ganti tema</span></ThemeButton></li></ul>
    </nav>
  );
}
