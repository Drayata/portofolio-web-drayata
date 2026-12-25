const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (Boolean(url) !== Boolean(key)) {
  throw new Error("Set both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or neither.");
}

/** Null when Supabase is not configured: the site then serves src/data/portfolio.ts and /admin stays closed. */
export const supabaseEnv = url && key ? { url, key } : null;

/** The browser never talks to Supabase itself, so page scripts do not need to read the session. */
export const sessionCookie = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" } as const;
