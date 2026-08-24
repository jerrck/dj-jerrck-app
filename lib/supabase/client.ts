import { createBrowserClient } from '@supabase/ssr';

// Client-side Supabase client — safe to use in 'use client' components.
// Uses the public anon key, which is restricted by the Row Level
// Security policies defined in supabase/schema.sql.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
