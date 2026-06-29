import Link from 'next/link'
import { IconSparkles } from './icons'
import type { TutorActivationStatus } from '@/types/tutor'

interface ActivationCardProps {
  activationStatus: TutorActivationStatus
}

const BENEFITS = [
  'Contact students directly',
  'Receive bookings',
  'Access messaging',
  'Appear in tutor searches',
]

export default function ActivationCard({ activationStatus }: ActivationCardProps) {
  if (activationStatus === 'active') {
    return (
      <section
        data-od-id="activation-active"
        className="bg-green-50 border border-green-200 rounded-[10px] p-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
            <IconSparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-green-900">Your account is active.</h2>
            <p className="mt-1 text-sm text-green-800">
              Students can contact you and book lessons now.
            </p>
          </div>
        </div>
      </section>
    )
  }

  if (activationStatus === 'awaiting_payment') {
    return (
      <section
        data-od-id="activation-awaiting"
        className="bg-amber-50 border border-amber-200 rounded-[10px] p-6"
      >
        <h2 className="text-base font-semibold text-amber-900">Payment in progress</h2>
        <p className="mt-2 text-sm text-amber-800">
          We sent an M-Pesa STK push to your phone. Complete the payment to unlock your account.
          If the prompt didn&apos;t arrive, you can{' '}
          <Link href="/dashboard/activate" className="font-medium underline">
            retry
          </Link>
          .
        </p>
      </section>
    )
  }

  // Default: new, profile_incomplete, suspended
  return (
    <section
      data-od-id="activation-cta"
      className="bg-white border border-slate-200 rounded-[10px] p-6"
    >
      <h2 className="text-base font-semibold text-slate-900">Activate your account</h2>
      <p className="mt-1 text-sm text-slate-500">
        One-time activation fee:{' '}
        <span className="font-semibold text-slate-900">KES 100</span>
      </p>

      <ul className="mt-4 space-y-1.5">
        {BENEFITS.map((b) => (
          <li key={b} className="flex items-center gap-2 text-sm text-slate-700">
            <span className="text-green-600">✓</span>
            {b}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <Link
          href="/dashboard/activate"
          className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors"
        >
          Activate via M-Pesa
        </Link>
      </div>
    </section>
  )
}
