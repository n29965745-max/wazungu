import { createClient } from '@supabase/supabase-js'

/**
 * Service-role Supabase client.
 *
 * Has full admin (service_role) on the project — bypasses RLS. Use only from
 * server-side code paths that need to act on behalf of a different user or
 * that have no authenticated session at all (e.g. inbound webhooks).
 *
 * NEVER import this from a 'use client' module or pass the resulting client
 * to the browser. The service role key stays in `SUPABASE_SERVICE_ROLE_KEY`
 * (server env only); it's not exposed via NEXT_PUBLIC_*.
 *
 * Typical use:
 *
 *   // In a Route Handler called by an external service (no user session):
 *   const admin = createAdminClient()
 *   await admin.from('activation_payments').update(...)
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    throw new Error(
      'createAdminClient: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in server env.',
    )
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
