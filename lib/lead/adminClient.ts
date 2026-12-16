'use client';

import { createClient as create, type SupabaseClient } from '@supabase/supabase-js';

// The admin area has its own login, kept apart from the learner app's: signing in or out
// of one never changes the other, even in the same browser.
let client: SupabaseClient | null = null;

export function adminClient(): SupabaseClient {
  client ??= create(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { storageKey: 'e2l-admin-auth', flowType: 'implicit', detectSessionInUrl: true, persistSession: true },
  });
  return client;
}
