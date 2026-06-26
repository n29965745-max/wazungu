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
  } | null = null
  let studentData: {
    learning_goal: string | null
    proficiency_level: string | null
  } | null = null

  if (profile.role === 'tutor') {
    const { data } = await supabase
      .from('tutors')
      .select('hourly_rate_ksh, years_experience, bio, is_verified, is_available')
      .eq('profile_id', user.id)
      .maybeSingle()
    tutorData = data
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
              className="mb-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-[var(--color-teal-800)]"
            >
              🎉 Your profile is set up. Welcome to Karibu Mwalimu!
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
              firstName={profile.first_name}
              hourlyRate={tutorData?.hourly_rate_ksh ?? null}
              yearsExperience={tutorData?.years_experience ?? null}
              bio={tutorData?.bio ?? null}
              isVerified={tutorData?.is_verified ?? false}
              isAvailable={tutorData?.is_available ?? true}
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
