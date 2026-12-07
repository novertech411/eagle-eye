import { redirect } from 'next/navigation'
import { Panel, TopBar } from '@/components/app-shell/top-bar'
import { ProfileForm } from '@/components/profile/profile-form'
import { getProfile, getProfileUser } from '@/lib/supabase/profile'

export const metadata = { title: 'Settings — Eagle Lense' }

export default async function SettingsPage() {
  const user = await getProfileUser()
  if (!user) redirect('/')
  const profile = await getProfile()

  return (
    <div className="flex min-w-0 flex-col gap-7">
      <TopBar title="Settings" />
      <Panel title="Profile" className="max-w-xl">
        <ProfileForm profile={profile} email={user.email} />
      </Panel>
    </div>
  )
}
