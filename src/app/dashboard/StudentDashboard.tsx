import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

interface StudentDashboardProps {
  firstName: string | null
  learningGoal: string | null
  proficiencyLevel: string | null
}

const levelLabel: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

export default function StudentDashboard({
  firstName,
  learningGoal,
  proficiencyLevel,
}: StudentDashboardProps) {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium text-[var(--color-purple-700)] uppercase tracking-wide">Student dashboard</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold font-heading text-gray-900">
          Habari, {firstName ?? 'friend'} 👋
        </h1>
        <p className="mt-2 text-gray-600 max-w-xl">
          Browse native Kiswahili tutors and book your first lesson in minutes.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-500">Your level</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {proficiencyLevel ? levelLabel[proficiencyLevel] ?? proficiencyLevel : 'Not set'}
          </p>
          <p className="mt-1 text-xs text-gray-500">You can update this from your profile anytime.</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm font-medium text-gray-500">Lessons booked</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">0</p>
          <p className="mt-1 text-xs text-gray-500">Confirmed and pending sessions</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-bold font-heading text-gray-900">Your learning goal</h2>
        <p className="mt-3 text-gray-700 whitespace-pre-wrap">
          {learningGoal || 'No goal set yet. Tell us why you want to learn Kiswahili so we can match you with the right tutor.'}
        </p>
      </Card>

      <Card className="p-6 bg-gradient-to-br from-[var(--color-purple-700)] to-[var(--color-purple-500)] text-white border-none">
        <h2 className="text-xl font-bold font-heading">Find your tutor</h2>
        <p className="mt-2 text-purple-50">
          Browse vetted native Kenyan Kiswahili tutors — choose by price, experience, and availability.
        </p>
        <div className="mt-6">
          <Button href="/tutors" variant="secondary">Browse tutors</Button>
        </div>
      </Card>
    </div>
  )
}
