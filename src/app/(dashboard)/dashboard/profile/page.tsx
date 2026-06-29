import Link from 'next/link'
import StatusBadge from '@/components/ui/StatusBadge'
import ProgressBar from '@/components/ui/ProgressBar'
import ProfileForm from './ProfileForm'
import { createClient } from '@/utils/supabase/server'

export const metadata = {
  title: 'Complete your profile | Cloud Workers',
}

export default async function ProfileCompletionPage() {
  const supabase = await createClient()

  // Layout already verified auth — fetch the user id without re-checking.
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  // Fetch existing tutor row to prefill the form. Without the DB tables in
  // place these queries will return null, so the form falls back to empty
  // defaults — safe to render.
  const { data: tutor } = await supabase
    .from('tutors')
    .select(
      'headline, bio, languages_spoken, teaching_experience, education, certifications, hourly_rate_ksh, availability_schedule, profile_photo_url, intro_video_url, activation_status, profile_completion_pct'
    )
    .eq('profile_id', user.id)
    .maybeSingle()

  const status = (tutor?.activation_status as
    | 'new'
    | 'profile_incomplete'
    | 'awaiting_payment'
    | 'active'
    | 'suspended'
    | null) ?? 'profile_incomplete'
  const completionPct = tutor?.profile_completion_pct ?? 0

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="bg-white border border-slate-200 rounded-[10px] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Profile
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Complete your tutor profile
            </h1>
            <p className="mt-2 text-sm text-slate-500 max-w-xl">
              Tell students about your teaching style and background. A complete
              profile gets 3× more booking requests.
            </p>
          </div>
          <StatusBadge status={status} />
        </div>

        <div className="mt-6">
          <ProgressBar value={completionPct} />
        </div>

        {status === 'active' ? (
          <div className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            ✅ Your profile is active. You can update these details anytime from
            the dashboard.
          </div>
        ) : null}

        {status === 'awaiting_payment' ? (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Finish your profile, then complete activation to start teaching.
            <Link
              href="/dashboard/activate"
              className="ml-2 font-semibold underline"
            >
              Go to activation →
            </Link>
          </div>
        ) : null}
      </header>

      <ProfileForm
        initial={{
          headline: tutor?.headline ?? '',
          bio: tutor?.bio ?? '',
          languagesSpoken: tutor?.languages_spoken ?? [],
          teachingExperienceYears: tutor?.teaching_experience ?? null,
          education: tutor?.education ?? '',
          certifications: tutor?.certifications ?? [],
          hourlyRateKsh: tutor?.hourly_rate_ksh ?? null,
          availability: Array.isArray(tutor?.availability_schedule)
            ? (tutor!.availability_schedule as Parameters<typeof ProfileForm>[0]['initial']['availability'])
            : [],
          introVideoUrl: tutor?.intro_video_url ?? '',
          profilePhotoUrl: tutor?.profile_photo_url ?? null,
        }}
      />
    </div>
  )
}
