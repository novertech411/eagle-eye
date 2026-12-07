'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile } from '@/app/(app)/settings/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PROFILE_LIMITS, type Profile, type ProfileInput, type ProfileSaveResult } from '@/lib/profile'

const fields = [
  { key: 'full_name', label: 'Full name', autoComplete: 'name' },
  { key: 'display_name', label: 'Display name (optional)', autoComplete: 'nickname' },
  { key: 'job_title', label: 'Job title', autoComplete: 'organization-title' },
  { key: 'clinic_name', label: 'Clinic name', autoComplete: 'organization' },
  { key: 'phone', label: 'Phone', autoComplete: 'tel' },
] as const

export function ProfileForm({ profile, email, welcome = false }: {
  profile: Profile | null
  email?: string
  welcome?: boolean
}) {
  const router = useRouter()
  const [input, setInput] = useState<ProfileInput>({
    full_name: profile?.full_name ?? '',
    display_name: profile?.display_name ?? '',
    job_title: profile?.job_title ?? null,
    clinic_name: profile?.clinic_name ?? null,
    phone: profile?.phone ?? null,
  })
  const [result, setResult] = useState<ProfileSaveResult>()
  const [saving, setSaving] = useState(false)

  async function save() {
    setSaving(true)
    setResult(undefined)
    try {
      const next = await updateProfile(input)
      setResult(next)
      if (welcome && 'ok' in next) router.replace('/dashboard')
    } catch {
      setResult({ error: 'Could not save your profile. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const errors = result && 'errors' in result ? result.errors : undefined

  return (
    <form className="flex flex-col gap-5" onSubmit={(event) => {
      event.preventDefault()
      if (!saving) void save()
    }}>
      {fields.filter(({ key }) => !welcome || key !== 'phone').map(({ key, label, autoComplete }) => {
        const help = key === 'display_name' ? 'Shown in the app. Defaults to your first name.' : undefined
        const error = errors?.[key]
        return (
          <div key={key} className="flex flex-col gap-2">
            <Label htmlFor={key}>{label}</Label>
            <Input
              id={key}
              type={key === 'phone' ? 'tel' : 'text'}
              required={key === 'full_name'}
              maxLength={PROFILE_LIMITS[key]}
              autoComplete={autoComplete}
              value={input[key] ?? ''}
              disabled={saving}
              aria-invalid={Boolean(error)}
              aria-describedby={error || help ? `${key}-help` : undefined}
              onChange={(event) => {
                setInput({ ...input, [key]: event.target.value })
                setResult(undefined)
              }}
            />
            {error || help ? (
              <p id={`${key}-help`} className={error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>
                {error ?? help}
              </p>
            ) : null}
          </div>
        )
      })}
      {!welcome ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="profile-email">Email</Label>
          <Input id="profile-email" type="email" readOnly value={email ?? ''} aria-describedby="profile-email-help" />
          <p id="profile-email-help" className="text-sm text-muted-foreground">
            Contact an administrator to change your email.
          </p>
        </div>
      ) : null}
      <Button type="submit" disabled={saving} className="self-start">
        {saving ? 'Saving…' : welcome ? 'Continue' : 'Save changes'}
      </Button>
      {result && 'error' in result ? <p role="alert" className="text-sm text-destructive">{result.error}</p> : null}
      {result && 'ok' in result && !welcome ? <p role="status" className="text-sm">Profile saved.</p> : null}
    </form>
  )
}
