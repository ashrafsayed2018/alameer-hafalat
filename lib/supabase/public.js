import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Cookie-less client for public, read-only queries. Unlike the server client it
// does not call cookies(), so pages using it can be statically cached (ISR).
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
}
