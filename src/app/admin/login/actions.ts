"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { email: string; error: string };

const credentials = z.object({ email: z.email().max(254), password: z.string().min(1).max(200) });
const WRONG = "Email atau password salah.";
const UNAVAILABLE = "Login sedang tidak bisa diproses. Coba lagi sebentar lagi.";

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim().slice(0, 254);
  if (!supabaseEnv) return { email, error: "Supabase belum diatur, jadi login belum bisa dipakai." };

  const input = credentials.safeParse({ email, password: formData.get("password") });
  if (!input.success) return { email, error: WRONG };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(input.data);
  if (error) {
    const unavailable = !error.status || error.status === 429 || error.status >= 500;
    if (unavailable) console.error("Sign-in failed:", error.message);
    return { email, error: unavailable ? UNAVAILABLE : WRONG };
  }

  // A valid account that is not an admin gets the same answer as a wrong password.
  const { data: admin, error: adminError } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    if (adminError) console.error("Admin check failed:", adminError.message);
    await supabase.auth.signOut({ scope: "local" });
    return { email, error: adminError ? UNAVAILABLE : WRONG };
  }
  redirect("/admin");
}
