"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

/**
 * Creates a browser Supabase client using public anon credentials only.
 * Row Level Security prevents unauthorized reads/writes even if inspected in DevTools.
 */
export function createBrowserSupabaseClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Supabase environment variables are not configured. Copy .env.example to .env.local first."
    );
  }
  return createBrowserClient(env.url, env.anonKey);
}
