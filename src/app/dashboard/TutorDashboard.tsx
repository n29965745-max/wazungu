import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

interface TutorDashboardProps {
  firstName: string | null
  hourlyRate: number | null
  yearsExperience: number | null
  bio: string | null
  isVerified: boolean
  isAvailable: boolean
}

export default function TutorDashboard({
  firstName,
  hourlyRate,
  yearsExperience,
  bio,
  isVerified,
  isAvailable,
}: TutorDashboardProps) {
  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--color-teal-700)] uppercase tracking-wide">Tutor dashboard</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold font-heading text-gray-900">
            Karibu, {firstName ?? 'Mwalimu'} 👋
          </h1>
          <p className="mt-2 text-gray-600 max-w-xl">
            Your profile is live. Students around the world can now find and book lessons with you.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-500">Hourly rate</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            KSh {hourlyRate?.toLocaleString() ?? '—'}
          </p>
          <p className="mt-1 text-xs text-gray-500">Per hour, all-in</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-500">Experience</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {yearsExperience ?? 0} {yearsExperience === 1 ? 'year' : 'years'}
          </p>
          <p className="mt-1 text-xs text-gray-500">Teaching Kiswahili</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-500">Status</p>
          <p className="mt-2 text-lg font-semibold text-gray-900">
            {isAvailable ? 'Available for bookings' : 'Not accepting students'}
          </p>
          <p className="mt-1 text-xs">
            {isVerified ? (
              <span className="text-[var(--color-green-700)]">Verified tutor ✓</span>
            ) : (
              <span className="text-gray-500">Verification pending</span>
            )}
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold font-heading text-gray-900">Your bio</h2>
        <p className="mt-3 text-gray-700 whitespace-pre-wrap">
          {bio || 'No bio yet. Update your profile to tell students about your teaching style and background.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/tutors" variant="outline">See public profile</Button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-bold font-heading text-gray-900">Upcoming sessions</h2>
        <p className="mt-3 text-gray-500">
          No sessions yet. Once a student books a lesson, it will appear here.
        </p>
      </Card>
    </div>
  )
}
