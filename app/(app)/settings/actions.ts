'use server'

import { revalidatePath } from 'next/cache'
import { validateProfile, type ProfileInput, type ProfileSaveResult } from '@/lib/profile'
import { createClient, getRequestUser } from '@/lib/supabase/server'

export async function updateProfile(input: ProfileInput): Promise<ProfileSaveResult> {
  const supabase = await createClient()
  const user = await getRequestUser(supabase)
  if (!user) return { error: 'Sign in to update your profile.' }

  if (input === null || typeof input !== 'object') {
    return { error: 'Could not save your profile. Please try again.' }
  }

  const result = validateProfile(input)
  if ('errors' in result) return result

  const { error } = await supabase.from('profiles').upsert({ id: user.id, ...result.value })
  if (error) return { error: 'Could not save your profile. Please try again.' }

  revalidatePath('/', 'layout')
  return { ok: true }
}
