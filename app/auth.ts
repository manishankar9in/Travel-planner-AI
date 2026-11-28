// app/auth.ts — server-side helper to get the Supabase session token
// Replaces the old Convex getAuthToken helper

import { createClient } from "@/lib/supabase/server";

/** Get the current user from the server side */
export async function getServerUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/** Get the JWT access token for server actions */
export async function getAuthToken(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}
