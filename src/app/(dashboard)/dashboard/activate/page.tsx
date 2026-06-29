import { redirect } from 'next/navigation'
import StatusBadge from '@/components/ui/StatusBadge'
import ActivateForm from './ActivateForm'
import { createClient } from '@/utils/supabase/server'

export const metadata = {
  title: 'Activate your tutor account | Cloud Workers',
}

export default async function ActivatePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null // layout already redirected

  const { data: tutor } = await supabase
    .from('tutors')
    .select('activation_status, profile_completion_pct, mpesa_phone')
    .eq('profile_id', user.id)
    .maybeSingle()

  const activationStatus = (tutor?.activation_status as
    | 'new'
    | 'profile_incomplete'
    | 'awaiting_payment'
    | 'active'
    | 'suspended'
    | null) ?? 'profile_incomplete'
  const profileCompletionPct = tutor?.profile_completion_pct ?? 0
  const savedPhone = tutor?.mpesa_phone ?? ''

  // If already active, send them to the dashboard.
  if (activationStatus === 'active') {
    redirect('/dashboard')
  }
  // If profile incomplete, force profile first.
  if (profileCompletionPct < 100) {
    redirect('/dashboard/profile?reason=activate')
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white border border-slate-200 rounded-[10px] p-8 relative overflow-hidden">
        <div
          aria-hidden
          className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-amber-100 mix-blend-multiply filter blur-2xl opacity-60"
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-amber-700">
                One-time activation
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                Activate your tutor account
              </h1>
            </div>
            <StatusBadge status={activationStatus} />
          </div>

          <div className="mt-6 rounded-[10px] bg-amber-50 border border-amber-200 p-5">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-semibold text-slate-900">
                KES 100
              </span>
              <span className="text-sm text-slate-600">one-time</span>
            </div>
            <p className="mt-2 text-sm text-amber-900">
              Pay with M-Pesa. We&apos;ll send an STK push to your phone — enter
              your PIN to confirm.
            </p>
          </div>

          <div className="mt-6">
            <ActivateForm
              defaultPhone={savedPhone}
              isProfileComplete={profileCompletionPct === 100}
            />
          </div>

          <p className="mt-4 text-xs text-slate-500 text-center">
            By activating, you agree to Cloud Workers&apos; tutor terms. Need
            help?{' '}
            <a href="mailto:[email protected]" className="underline">
              [email protected]
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
