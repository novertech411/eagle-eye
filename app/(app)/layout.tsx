import { MobileNav, Sidebar } from '@/components/app-shell/nav'
import { TopNav } from '@/components/app-shell/top-nav'
import { redirect } from 'next/navigation'
import { clinicNameFor, displayNameFor, isProfileComplete } from '@/lib/profile'
import { getProfile, getProfileUser } from '@/lib/supabase/profile'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getProfileUser()
  if (!user) redirect('/')
  const profile = await getProfile()
  if (!isProfileComplete(profile)) redirect('/welcome')

  const email = user.email ?? ''

  return (
    <div className="clinic-shell clinic-theme min-h-dvh">
      <Sidebar name={displayNameFor(profile, email)} email={email} />
      <TopNav clinicName={clinicNameFor(profile)} />
      <main className="clinic-main">
        <div className="clinic-content">{children}</div>
      </main>
      <MobileNav />
    </div>
  )
}
