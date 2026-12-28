import { z } from "zod";

// What the browser may send to /api/visit, and how the server sorts it. No cookies, and nothing that identifies a person is kept.
export const CHANNELS = ["Email", "Salin alamat email", "WhatsApp", "GitHub", "LinkedIn", "Telegram", "Instagram"] as const;
export const SOURCES = ["Google", "LinkedIn", "GitHub", "Langsung", "Lainnya"] as const;
export const DEVICES = ["Ponsel", "Desktop", "Tablet"] as const;

const origin = { path: z.string().max(200).startsWith("/"), referrer: z.string().max(253), campaign: z.string().max(60), touch: z.boolean() };
export const visitSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("view"), id: z.uuid(), ...origin }),
  z.object({ kind: z.literal("contact"), id: z.uuid(), ...origin, channel: z.enum(CHANNELS) }),
  z.object({ kind: z.literal("time"), id: z.uuid(), visibleMs: z.number().int().min(0).max(86_400_000) }),
]);
export type Visit = z.input<typeof visitSchema>;

/** `campaign` is utm_source and wins over the referring host, because it was put in the link on purpose. */
export function sourceOf(referrer: string, campaign: string, ownHost: string): (typeof SOURCES)[number] {
  const from = (campaign || referrer).toLowerCase();
  if (!from || (!campaign && from.replace(/^www\./, "") === ownHost.toLowerCase().replace(/:\d+$/, "").replace(/^www\./, ""))) return "Langsung";
  if (campaign ? from.includes("google") : /(^|\.)google(\.[a-z]{2,3}){1,2}$|^com\.google\./.test(from)) return "Google";
  if (campaign ? from.includes("linkedin") : /(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\./.test(from)) return "LinkedIn";
  if (campaign ? from.includes("github") : /(^|\.)github\.(com|io)$/.test(from)) return "GitHub";
  return "Lainnya";
}

/** iPads call themselves a Mac; the touch screen gives them away. */
export function deviceOf(userAgent: string, touch: boolean): (typeof DEVICES)[number] {
  if (/ipad|tablet|kindle|silk/i.test(userAgent) || (/android/i.test(userAgent) && !/mobile/i.test(userAgent)) || (/macintosh/i.test(userAgent) && touch)) return "Tablet";
  return /mobi|iphone|ipod|android/i.test(userAgent) ? "Ponsel" : "Desktop";
}

export const isBot = (userAgent: string) =>
  !/mozilla|opera/i.test(userAgent) || /(?<!cu)bot\b|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|scan|fetch|python|curl|wget|axios|puppeteer|playwright|phantom/i.test(userAgent);
