import { after } from 'next/server'
import { TopBar } from '@/components/app-shell/top-bar'
import { ExaminationForm } from '@/components/examination/examination-form'
import { wakeInferenceServer } from '@/lib/inference'

export const metadata = { title: 'Eye Examination — Eagle Lense' }

// Waking the inference server can take up to a minute on Render's free plan.
export const maxDuration = 120

export default function ExaminationPage() {
  // Runs after the page is sent, so the form never waits for the server to wake.
  after(wakeInferenceServer)

  return (
    <div className="clinic-examination flex min-w-0 flex-col gap-7">
      <TopBar title="Eye Examination" subtitle="Register the patient, then capture retinal images." />
      <ExaminationForm />
    </div>
  )
}
