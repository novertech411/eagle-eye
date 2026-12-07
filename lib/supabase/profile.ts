import { cache } from 'react'
import { createClient, getRequestUser } from './server'
import type { Profile } from './types'

type Supabase = Awaited<ReturnType<typeof createClient>>

export async function selectProfile(supabase: Supabase, userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, display_name, job_title, clinic_name, phone')
    .eq('id', userId)
    .maybeSingle<Profile>()
  if (error) throw new Error('Could not load the profile.')
  return data
}

export const getProfile = cache(async () => {
  const supabase = await createClient()
  const user = await getProfileUser()
  return user ? selectProfile(supabase, user.id) : null
})

export const getProfileUser = cache(async () => getRequestUser(await createClient()))
