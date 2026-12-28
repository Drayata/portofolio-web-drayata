import { createClient } from "@supabase/supabase-js";
import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import { getProjects } from "@/lib/content";
import { supabaseEnv } from "@/lib/supabase/env";
import { deviceOf, isBot, sourceOf, visitSchema } from "@/lib/visits";

const secret = process.env.SUPABASE_SECRET_KEY;
const db = supabaseEnv && secret ? createClient(supabaseEnv.url, secret, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
if (supabaseEnv && !secret && process.env.NODE_ENV === "production") console.error("Visits are not recorded: SUPABASE_SECRET_KEY is missing.");

const MAX_BYTES = 1024;
const FIXED_PATHS = ["/", "/projects", "/about", "/certifications"];
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });

/** One visitor for one day. The salt changes at midnight in Jakarta, so without the secret key days cannot be linked. */
function visitorOf(request: NextRequest, userAgent: string) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const salt = createHmac("sha256", secret ?? "").update(`visitor ${today.format(new Date())}`).digest();
  return createHmac("sha256", salt).update(`${ip}\n${userAgent}`).digest("hex");
}

const reply = (status: number) => new Response(null, { status });

export async function POST(request: NextRequest) {
  const { headers } = request;
  const host = headers.get("x-forwarded-host") ?? headers.get("host") ?? "";
  const origin = headers.get("origin") ?? "";
  if (!URL.canParse(origin) || new URL(origin).host !== host) return reply(403);
  const length = Number(headers.get("content-length"));
  if (!(length > 0 && length <= MAX_BYTES)) return reply(413);

  // Everything below that is not worth recording gets the same empty answer, so the browser console stays quiet.
  const userAgent = headers.get("user-agent") ?? "";
  const isOwner = request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token/.test(name));
  if (!db || process.env.NODE_ENV !== "production" || isOwner || headers.get("sec-gpc") === "1" || isBot(userAgent)) return reply(204);

  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return reply(400);
  }
  const parsed = visitSchema.safeParse(body);
  if (!parsed.success) return reply(400);
  const visit = parsed.data;

  try {
    if (visit.kind === "time") {
      const { error } = await db.rpc("record_time", { p_id: visit.id, p_visible_ms: visit.visibleMs });
      if (error) throw new Error(error.message);
      return reply(204);
    }
    // Only pages that exist, so nobody can fill the table with made-up addresses.
    const isPage = FIXED_PATHS.includes(visit.path) || (await getProjects()).some(({ slug }) => visit.path === `/projects/${slug}`);
    if (!isPage) return reply(204);
    const { error } = await db.rpc("record_visit", {
      p_id: visit.id,
      p_kind: visit.kind,
      p_visitor: visitorOf(request, userAgent),
      p_path: visit.path,
      p_source: sourceOf(visit.referrer, visit.campaign, host),
      p_device: deviceOf(userAgent, visit.touch),
      p_channel: visit.kind === "contact" ? visit.channel : null,
    });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("Could not record a visit:", error);
  }
  return reply(204);
}
