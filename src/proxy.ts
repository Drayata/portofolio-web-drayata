import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie, supabaseEnv } from "@/lib/supabase/env";

// Refreshes the session and turns away signed-out visitors early. Pages and Server Actions still check for an admin themselves.
export async function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname === "/admin/login";
  if (!supabaseEnv) return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", request.url));

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseEnv.url, supabaseEnv.key, {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // No code between createServerClient and getClaims: this call is what refreshes the session.
  const { data } = await supabase.auth.getClaims();
  // Server Actions check for an admin themselves and answer with a message, so an expired session does not discard the form.
  if (data || isLogin || request.headers.has("next-action")) return response;

  const redirect = NextResponse.redirect(new URL("/admin/login", request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  for (const name of ["cache-control", "expires", "pragma"]) {
    const value = response.headers.get(name);
    if (value) redirect.headers.set(name, value);
  }
  return redirect;
}

export const config = { matcher: "/admin/:path*" };
