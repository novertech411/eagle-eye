import { timingSafeEqual } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// Supabase pauses free projects after a period with no activity, which takes down sign-in
// and all data. Vercel Cron calls this route on the schedule in vercel.json; one small
// database request is enough to count as activity.
//
// Vercel sends "Authorization: Bearer <CRON_SECRET>" when the CRON_SECRET environment
// variable is set, so only the cron (or someone holding the secret) can trigger it.

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const given = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // A plain anonymous client: lib/supabase/server.ts would treat the cron's bearer secret
  // as a user's access token. Row-level security means this reads no patient data.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )

  const { error } = await supabase
    .from('examinations')
    .select('id', { count: 'exact', head: true })

  if (error) {
    console.error('Supabase keep-alive failed:', error.message)
    return NextResponse.json({ ok: false }, { status: 502 })
  }
  return NextResponse.json({ ok: true, at: new Date().toISOString() })
}
