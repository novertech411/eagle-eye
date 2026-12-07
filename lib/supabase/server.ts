import { createServerClient } from '@supabase/ssr'
import { cookies, headers } from 'next/headers'

// The mobile app has no cookies, so it sends its Supabase access token as
// "Authorization: Bearer <token>". The browser app never sends this header.
async function bearerToken() {
  const header = (await headers()).get('authorization')
  const match = header?.match(/^Bearer\s+(\S+)$/i)
  return match ? match[1] : null
}

// Create a new client per request; never share one between requests.
export async function createClient() {
  const cookieStore = await cookies()
  const token = await bearerToken()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      // With a bearer token, database and storage requests run as that user, so RLS still applies.
      ...(token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}),
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Server components can't write cookies. This is safe to ignore
            // because middleware.ts refreshes the session on every request.
          }
        },
      },
    },
  )
}

type Supabase = Awaited<ReturnType<typeof createClient>>

// Verifies the signed-in user with Supabase, from the cookie session or the mobile app's bearer token.
export async function getRequestUser(supabase: Supabase) {
  const token = await bearerToken()
  const {
    data: { user },
  } = token ? await supabase.auth.getUser(token) : await supabase.auth.getUser()
  return user
}
