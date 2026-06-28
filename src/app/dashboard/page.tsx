import { redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/utils/supabase/server'
import TutorDashboard from './TutorDashboard'
import StudentDashboard from './StudentDashboard'
import SignOutForm from './SignOutForm'

type SearchParams = Promise<{ welcome?: string; booked?: string }>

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
    .single()

  if (!profile) {
    redirect('/onboarding')
  }
  if (!profile.role) {
    redirect('/onboarding')
  }

  const params = await searchParams
  const showWelcome = params.welcome === '1'
  const showBooked = params.booked === '1'

  let tutorData: {
    hourly_rate_ksh: number | null
    years_experience: number | null
    bio: string | null
    is_verified: boolean
    is_available: boolean
    activation_status: 'new' | 'profile_incomplete' | 'awaiting_payment' | 'active' | 'suspended' | null
    profile_completion_pct: number | null
  } | null = null
  let studentData: {
    learning_goal: string | null
    proficiency_level: string | null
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

  if (profile.role === 'tutor') {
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

    // Open student requests visible to active tutors (RLS-gated).
    if (tutorData?.activation_status === 'active') {
      const { count: rCount } = await supabase
        .from('student_requests')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);
      studentRequestsCount = rCount ?? 0;
    }
  } else if (profile.role === 'student') {
    const { data } = await supabase
      .from('students')
      .select('learning_goal, proficiency_level')
      .eq('profile_id', user.id)
      .maybeSingle()
    studentData = data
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
              🎉 Your profile is set up. Welcome to Cloud Workers!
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

          {profile.role === 'tutor' ? (
            <TutorDashboard
              tutorId={user.id}
              firstName={profile.first_name}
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
          ) : (
            <StudentDashboard
              firstName={profile.first_name}
              learningGoal={studentData?.learning_goal ?? null}
              proficiencyLevel={studentData?.proficiency_level ?? null}
            />
          )}
        </div>
      </main>
    </div>
  )
}
