import type { Project, SocialLink } from "@/types/portfolio";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** The one rule for social links: the site hides a link that fails it, and the admin shows the message. */
export function checkLink({ label, href }: SocialLink): { ok: boolean; message: string } {
  if (!href) return { ok: false, message: "Kosong, jadi tidak tampil." };
  if (!URL.canParse(href)) return { ok: false, message: "Alamatnya belum lengkap." };
  const { protocol, hostname } = new URL(href);
  if (!/^https?:$/.test(protocol)) return { ok: false, message: "Awali dengan https://" };
  const wrongTelegram = label === "Telegram" && !/^(.+\.)?(t\.me|telegram\.(me|org))$/.test(hostname);
  if (href.includes("USERNAME")) {
    return { ok: false, message: wrongTelegram ? "Masih USERNAME, dan alamatnya bukan milik Telegram." : "Ganti USERNAME dengan nama akunmu." };
  }
  if (wrongTelegram) return { ok: false, message: "Alamat ini bukan milik Telegram." };
  return { ok: true, message: "Valid." };
}

export function publicLinks(links: readonly SocialLink[]) {
  return links.flatMap(({ label, href }) => (href && checkLink({ label, href }).ok ? [{ label, href }] : []));
}

// Many projects repeat the status in `year`; show it only when it adds something.
export function projectStatus({ status, year }: Pick<Project, "status" | "year">) {
  return !year || status.toLowerCase().includes(year.toLowerCase()) ? status : `${status}, ${year}`;
}

export const slugify = (text: string) =>
  text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-+|-+$/g, "");
