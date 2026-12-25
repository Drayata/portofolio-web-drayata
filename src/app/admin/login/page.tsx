import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="login">
      <p className="word"><span>Drayata<sup aria-hidden="true">°</sup></span><small>Admin</small></p>
      <h1>Masuk, <em>lalu atur situsmu.</em></h1>
      <LoginForm />
      {/* A full page load keeps admin styles out of the public site. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="ul login-back" href="/">Kembali ke situs</a>
    </main>
  );
}
