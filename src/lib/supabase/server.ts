import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { sessionCookie, supabaseEnv } from "./env";

/** Client that acts as the signed-in user, so row level security applies. */
export async function createClient() {
  if (!supabaseEnv) throw new Error("Supabase is not configured.");
  const cookieStore = await cookies();
  return createServerClient(supabaseEnv.url, supabaseEnv.key, {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies; src/proxy.ts refreshes the session instead.
        }
      },
    },
  });
}
