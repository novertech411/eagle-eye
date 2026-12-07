import { redirect } from 'next/navigation'
import { LoginShell } from '@/components/login/login-shell'
import { ProfileForm } from '@/components/profile/profile-form'
import { isProfileComplete } from '@/lib/profile'
import { getProfile, getProfileUser } from '@/lib/supabase/profile'

export default async function WelcomePage() {
  const user = await getProfileUser()
  if (!user) redirect('/')
  const profile = await getProfile()
  if (isProfileComplete(profile)) redirect('/dashboard')

  return (
    <LoginShell title="Complete your profile">
      <ProfileForm profile={profile} welcome />
    </LoginShell>
  )
}
