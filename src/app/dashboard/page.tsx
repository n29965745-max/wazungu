import { redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/utils/supabase/server'
import TutorDashboard from './TutorDashboard'
import SignOutForm from './SignOutForm'

type SearchParams = Promise<{ welcome?: string; booked?: string; warning?: string }>

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, first_name')
    .eq('id', user.id)
    .maybeSingle()

  // Don't redirect away from the dashboard based on profile state. The
  // dashboard renders the pre-activation view (with a "Start profile" CTA
  // pointing at /dashboard/profile) when activation_status /
  // profile_completion_pct indicate an incomplete profile. Users can fill
  // out their profile inline without being bounced through a separate
  // onboarding step.

  const params = await searchParams
  const showWelcome = params.welcome === '1'
  const showBooked = params.booked === '1'
  const saveWarning = params.warning ? decodeURIComponent(params.warning) : null
  const firstName = profile?.first_name?.trim() || null
  const greetingName = firstName ?? 'tutor'

  let tutorData: {
    hourly_rate_ksh: number | null
    years_experience: number | null
    bio: string | null
    is_verified: boolean
    is_available: boolean
    activation_status: 'new' | 'profile_incomplete' | 'awaiting_payment' | 'active' | 'suspended' | null
    profile_completion_pct: number | null
  } | null = null

  // Counters surfaced on the active tutor dashboard. Defaults to 0 for
  // tables that don't exist yet (messages, notifications, earnings). Once
  // those tables land in a future migration, swap the literal 0s for real
  // .select('id', { count: 'exact', head: true }) queries.
  let bookingsCount = 0;
  let studentRequestsCount = 0;
  const earningsKsh = 0;
  const messagesCount = 0;
  const notificationsCount = 0;

  const { data } = await supabase
    .from('tutors')
    .select(
      'hourly_rate_ksh, years_experience, bio, is_verified, is_available, activation_status, profile_completion_pct'
    )
    .eq('profile_id', user.id)
    .maybeSingle()
  tutorData = data

  // Bookings count — table exists from migration 00001.
  const { count: bCount } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('tutor_id', user.id);
  bookingsCount = bCount ?? 0;

  // Open student requests visible to active tutors (RLS-gated). The
  // student_requests table ships in migration 00007 — until that runs,
  // PostgREST returns 'relation does not exist' / schema-cache errors.
  // We swallow that single error and keep the page rendering.
  if (tutorData?.activation_status === 'active') {
    try {
      const { count: rCount } = await supabase
        .from('student_requests')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);
      studentRequestsCount = rCount ?? 0;
    } catch {
      // student_requests table not migrated yet — leave the tile at 0.
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-end mb-2">
            <SignOutForm />
          </div>

          {showWelcome ? (
            <div
              role="status"
              className="mb-6 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-sm text-[var(--color-purple-800)]"
            >
              🎉 Welcome, {greetingName}! Your profile is set up.
            </div>
          ) : null}
          {saveWarning ? (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
            >
              <p className="font-semibold">Heads up, {greetingName}</p>
              <p className="mt-1">{saveWarning}</p>
            </div>
          ) : null}
          {showBooked ? (
            <div
              role="status"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
            >
              📚 Booking request sent! The tutor will confirm shortly.
            </div>
          ) : null}

          <TutorDashboard
            tutorId={user.id}
            firstName={firstName}
            hourlyRate={tutorData?.hourly_rate_ksh ?? null}
            yearsExperience={tutorData?.years_experience ?? null}
            bio={tutorData?.bio ?? null}
            isVerified={tutorData?.is_verified ?? false}
            isAvailable={tutorData?.is_available ?? true}
            activationStatus={tutorData?.activation_status ?? 'profile_incomplete'}
            profileCompletionPct={tutorData?.profile_completion_pct ?? 0}
            studentRequestsCount={studentRequestsCount}
            bookingsCount={bookingsCount}
            earningsKsh={earningsKsh}
            messagesCount={messagesCount}
            notificationsCount={notificationsCount}
          />
        </div>
      </main>
    </div>
  )
}
