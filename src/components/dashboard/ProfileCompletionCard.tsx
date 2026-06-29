import ProgressBar from '@/components/ui/ProgressBar'
import Link from 'next/link'

interface ProfileCompletionCardProps {
  completionPct: number
  hasPhoto: boolean
  hasBio: boolean
  hasLanguages: boolean
  hasTeachingExperience: boolean
  hasAvailability: boolean
}

const CHECKLIST: Array<{
  label: string
  key: keyof Omit<ProfileCompletionCardProps, 'completionPct'>
}> = [
  { label: 'Profile photo', key: 'hasPhoto' },
  { label: 'Bio', key: 'hasBio' },
  { label: 'Languages', key: 'hasLanguages' },
  { label: 'Teaching experience', key: 'hasTeachingExperience' },
  { label: 'Availability', key: 'hasAvailability' },
]

export default function ProfileCompletionCard({
  completionPct,
  hasPhoto,
  hasBio,
  hasLanguages,
  hasTeachingExperience,
  hasAvailability,
}: ProfileCompletionCardProps) {
  const flags = { hasPhoto, hasBio, hasLanguages, hasTeachingExperience, hasAvailability }
  const cta = completionPct === 0 ? 'Start profile' : completionPct === 100 ? 'Review profile' : 'Continue profile'

  return (
    <section
      data-od-id="profile-completion"
      className="bg-white border border-slate-200 rounded-[10px] p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Profile completion</h2>
          <p className="mt-1 text-sm text-slate-500">
            {completionPct}% complete · finish to unlock activation
          </p>
        </div>
        <Link
          href="/dashboard/profile"
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors"
        >
          {cta}
        </Link>
      </div>

      <div className="mt-5">
        <ProgressBar value={completionPct} />
      </div>

      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
        {CHECKLIST.map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-sm">
            <span aria-hidden="true">{flags[item.key] ? '✅' : '○'}</span>
            <span className={flags[item.key] ? 'text-slate-700' : 'text-slate-400'}>
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
