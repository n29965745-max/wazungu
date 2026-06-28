import { redirect } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressBar from '@/components/ui/ProgressBar';
import ProfileForm from './ProfileForm';
import { createClient } from '@/utils/supabase/server';

export const metadata = {
  title: 'Complete your profile | Cloud Workers',
};

export default async function ProfileCompletionPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login?redirect=/dashboard/profile');
  }

  // Fetch existing profile + tutor row to prefill the form. Without the DB
  // tables in place these queries will return null, so the form falls back to
  // empty defaults — safe to render.
  const { data: _profile } = await supabase
    .from('profiles')
    .select('first_name, last_name, phone')
    .eq('id', user.id)
    .maybeSingle();

  const { data: tutor } = await supabase
    .from('tutors')
    .select(
      'headline, bio, languages_spoken, teaching_experience, education, certifications, hourly_rate_ksh, availability_schedule, profile_photo_url, intro_video_url, activation_status, profile_completion_pct'
    )
    .eq('profile_id', user.id)
    .maybeSingle();

  const status = (tutor?.activation_status as
    | 'new'
    | 'profile_incomplete'
    | 'awaiting_payment'
    | 'active'
    | 'suspended'
    | null) ?? 'profile_incomplete';
  const completionPct = tutor?.profile_completion_pct ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header card */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[var(--color-purple-700)] uppercase tracking-wide">
                  Profile
                </p>
                <h1 className="mt-2 text-2xl sm:text-3xl font-bold font-heading text-gray-900">
                  Complete your tutor profile
                </h1>
                <p className="mt-2 text-gray-600 max-w-xl">
                  Tell students about your teaching style and background. A
                  complete profile gets 3× more booking requests.
                </p>
              </div>
              <StatusBadge status={status} />
            </div>

            <div className="mt-6">
              <ProgressBar value={completionPct} />
            </div>

            {status === 'active' ? (
              <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                ✅ Your profile is active. You can update these details anytime
                from the dashboard.
              </div>
            ) : null}

            {status === 'awaiting_payment' ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Finish your profile, then complete activation to start teaching.
                <Link
                  href="/dashboard/activate"
                  className="ml-2 font-semibold underline"
                >
                  Go to activation →
                </Link>
              </div>
            ) : null}
          </div>

          {/* Form */}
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
      </main>
    </div>
  );
}
