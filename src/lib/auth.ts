import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/** The signed-in admin, or null. Checks the verified token and the admins table. */
export const getAdmin = cache(async () => {
  if (!supabaseEnv) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;
  const { data: row, error } = await supabase.from("admins").select("user_id").eq("user_id", data.claims.sub).maybeSingle();
  if (error) {
    console.error("Admin check failed:", error.message);
    throw new Error("Admin check failed.");
  }
  return row ? { id: data.claims.sub, email: data.claims.email ?? "" } : null;
});

/** Call in every admin page. Layouts do not re-run on client navigation, so a layout check is not enough. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
