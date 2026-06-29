import { createClient } from '@/utils/supabase/server'
import DashboardHeader from '@/components/dashboard/DashboardHeader'
import QuickStatsGrid from '@/components/dashboard/QuickStatsGrid'
import ProfileCompletionCard from '@/components/dashboard/ProfileCompletionCard'
import ActivationCard from '@/components/dashboard/ActivationCard'
import StudentRequestsSection from '@/components/dashboard/StudentRequestsSection'
import DashboardFooter from '@/components/dashboard/DashboardFooter'
import type { StudentRequest, TutorActivationStatus } from '@/types/tutor'

// Sample student requests — replaced by a real query once migration 00007
// is applied to live DB.
const SAMPLE_REQUESTS: StudentRequest[] = [
  {
    id: 'sample-1',
    studentName: 'Anna Müller',
    country: '🇩🇪 Germany',
    learningGoal: 'Travel conversation in Kiswahili',
    currentLevel: 'beginner',
    preferredSchedule: 'Weekday evenings (EAT)',
  },
  {
    id: 'sample-2',
    studentName: "James O'Connor",
    country: '🇮🇪 Ireland',
    learningGoal: 'Heritage and family connection',
    currentLevel: 'intermediate',
    preferredSchedule: 'Saturday mornings (EAT)',
  },
  {
    id: 'sample-3',
    studentName: 'Yuki Tanaka',
    country: '🇯🇵 Japan',
    learningGoal: 'Business Kiswahili for NGO work',
    currentLevel: 'beginner',
    preferredSchedule: 'Flexible, 2×/week',
  },
]

type TutorRow = {
  bio: string | null
  years_experience: number | null
  languages_spoken: string[] | null
  availability_schedule: string[] | null
  profile_photo_url: string | null
  headline: string | null
  activation_status: 'new' | 'profile_incomplete' | 'awaiting_payment' | 'active' | 'suspended' | null
  profile_completion_pct: number | null
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null // layout already redirected

  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name')
    .eq('id', user.id)
    .maybeSingle()
  const firstName = profile?.first_name?.trim() || null

  const { data: tutor } = await supabase
    .from('tutors')
    .select(
      'bio, years_experience, languages_spoken, availability_schedule, profile_photo_url, headline, activation_status, profile_completion_pct'
    )
    .eq('profile_id', user.id)
    .maybeSingle<TutorRow>()

  const activationStatus = (tutor?.activation_status ?? 'profile_incomplete') as TutorActivationStatus
  const isActive = activationStatus === 'active'
  const completionPct = tutor?.profile_completion_pct ?? 0

  // Bookings count — real table from migration 00001.
  let bookingsCount = 0
  const { count: bCount } = await supabase
    .from('bookings')
    .select('id', { count: 'exact', head: true })
    .eq('tutor_id', user.id)
  bookingsCount = bCount ?? 0

  // Student requests count — table ships in migration 00007; until that runs,
  // PostgREST returns 'relation does not exist'. Guarded so the page still renders.
  let studentRequestsCount = 0
  if (isActive) {
    try {
      const { count: rCount } = await supabase
        .from('student_requests')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true)
      studentRequestsCount = rCount ?? 0
    } catch {
      // student_requests not migrated yet — leave at 0
    }
  }

  const hasBio = !!tutor?.bio?.trim()
  const hasLanguages = !!tutor?.languages_spoken && tutor.languages_spoken.length > 0
  const hasTeachingExperience = !!tutor?.years_experience && tutor.years_experience > 0
  const hasAvailability = !!tutor?.availability_schedule && tutor.availability_schedule.length > 0
  const hasPhoto = !!tutor?.profile_photo_url

  return (
    <div className="space-y-6">
      <DashboardHeader firstName={firstName} activationStatus={activationStatus} />

      {isActive ? (
        <>
          <QuickStatsGrid
            studentRequestsCount={studentRequestsCount}
            messagesCount={0}
            bookingsCount={bookingsCount}
            earningsKsh={0}
          />
          <StudentRequestsSection requests={SAMPLE_REQUESTS} isActive={isActive} />
        </>
      ) : (
        <>
          <ProfileCompletionCard
            completionPct={completionPct}
            hasPhoto={hasPhoto}
            hasBio={hasBio}
            hasLanguages={hasLanguages}
            hasTeachingExperience={hasTeachingExperience}
            hasAvailability={hasAvailability}
          />
          <ActivationCard activationStatus={activationStatus} />
          <StudentRequestsSection requests={SAMPLE_REQUESTS} isActive={isActive} />
        </>
      )}

      <DashboardFooter />
    </div>
  )
}
