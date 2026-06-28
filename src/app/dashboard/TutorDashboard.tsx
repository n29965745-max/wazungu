import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import StatusBadge from '@/components/ui/StatusBadge';
import ProgressBar from '@/components/ui/ProgressBar';
import StatTile from '@/components/ui/StatTile';
import ActivationSection from '@/components/tutor/ActivationSection';
import StudentRequestCard from '@/components/tutor/StudentRequestCard';
import type { StudentRequest, TutorActivationStatus } from '@/types/tutor';

interface TutorDashboardProps {
  tutorId: string;
  firstName: string | null;
  hourlyRate: number | null;
  yearsExperience: number | null;
  bio: string | null;
  isVerified: boolean;
  isAvailable: boolean;
  activationStatus: TutorActivationStatus;
  profileCompletionPct: number;
  studentRequestsCount: number;
  bookingsCount: number;
  earningsKsh: number;
  messagesCount: number;
  notificationsCount: number;
}

// Sample student requests shown before activation. Will be replaced with a
// real `student_requests` query once the DB schema is in place (#11).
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
    studentName: 'James O\u2019Connor',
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
];

export default function TutorDashboard({
  tutorId,
  firstName,
  hourlyRate,
  // yearsExperience + isAvailable: accepted in the prop surface so the
  // dashboard can display them once the data feed lands; not rendered yet.
  yearsExperience: _yearsExperience,
  bio,
  isVerified,
  isAvailable: _isAvailable,
  activationStatus,
  profileCompletionPct,
  studentRequestsCount,
  bookingsCount,
  earningsKsh,
  messagesCount,
  notificationsCount,
}: TutorDashboardProps) {
  const contactLocked =
    activationStatus !== 'active' && activationStatus !== 'suspended';
  const isActive = activationStatus === 'active';

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--color-purple-700)] uppercase tracking-wide">
            Tutor dashboard
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold font-heading text-gray-900">
            Karibu, {firstName ?? 'tutor'} 👋
          </h1>
          <p className="mt-2 text-gray-600 max-w-xl">
            {isActive
              ? 'Your profile is live. Students around the world can find and book lessons with you.'
              : 'Complete your profile and activate your account to start teaching Kiswahili students.'}
          </p>
        </div>
        <StatusBadge status={activationStatus} />
      </header>

      {isActive ? (
        // ─── ACTIVE VIEW ────────────────────────────────────────────────
        <>
          {/* Widget grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatTile
              label="Student requests"
              value={studentRequestsCount}
              hint={studentRequestsCount === 0 ? 'No open requests' : 'Open requests'}
              accent="purple"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-2.13a4 4 0 100-8 4 4 0 000 8zm6 0a4 4 0 100-8 4 4 0 000 8zM12 14a4 4 0 100-8 4 4 0 000 8z" />
                </svg>
              }
            />
            <StatTile
              label="Messages"
              value={messagesCount}
              hint={messagesCount === 0 ? 'Inbox empty' : 'Unread threads'}
              accent="purple"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              }
            />
            <StatTile
              label="Bookings"
              value={bookingsCount}
              hint={bookingsCount === 0 ? 'No bookings yet' : 'Confirmed + completed'}
              accent="purple"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
            />
            <StatTile
              label="Earnings"
              value={`KSh ${earningsKsh.toLocaleString()}`}
              hint={earningsKsh === 0 ? 'No payouts yet' : 'Lifetime gross'}
              accent="green"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8v8m0 0v2m0-6V6" />
                </svg>
              }
            />
            <StatTile
              label="Hourly rate"
              value={hourlyRate ? `KSh ${hourlyRate.toLocaleString()}` : '—'}
              hint={isVerified ? 'Verified tutor ✓' : 'Verification pending'}
              accent="amber"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatTile
              label="Notifications"
              value={notificationsCount}
              hint={notificationsCount === 0 ? 'You\u2019re all caught up' : 'New this week'}
              accent="slate"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              }
            />
          </div>

          {/* Unlocked actions */}
          <Card className="p-6">
            <h2 className="text-lg font-bold font-heading text-gray-900">
              Quick actions
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Everything you need to teach, message, and manage your account.
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <Button href="/tutors" variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Message Student
              </Button>
              <Button href="/tutors" variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Apply to Teach
              </Button>
              <Button href="/tutors" variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Schedule Lessons
              </Button>
              <Button href="/dashboard/profile" variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Manage Profile
              </Button>
              <Button href="/dashboard" variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                View Earnings
              </Button>
            </div>
          </Card>

          {/* Bio */}
          <Card className="p-6">
            <h2 className="text-xl font-bold font-heading text-gray-900">Your bio</h2>
            <p className="mt-3 text-gray-700 whitespace-pre-wrap">
              {bio || 'No bio yet. Update your profile to tell students about your teaching style and background.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={`/tutors/${tutorId}`} variant="outline">
                See public profile
              </Button>
              <Button href="/dashboard/profile" variant="outline">
                Edit profile
              </Button>
            </div>
          </Card>

          {/* Upcoming sessions */}
          <Card className="p-6">
            <h2 className="text-xl font-bold font-heading text-gray-900">
              Upcoming sessions
            </h2>
            <p className="mt-3 text-gray-500">
              No sessions yet. Once a student books a lesson, it will appear here.
            </p>
          </Card>
        </>
      ) : (
        // ─── PRE-ACTIVATION VIEW ─────────────────────────────────────────
        <>
          {/* Profile completion summary */}
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold font-heading text-gray-900">
                  Complete your profile
                </h2>
                <p className="mt-1 text-sm text-gray-600 max-w-xl">
                  Your profile needs to be at 100% before you can activate your
                  account and start teaching.
                </p>
              </div>
              <Button href="/dashboard/profile" variant="outline" size="sm">
                {profileCompletionPct === 0
                  ? 'Start profile'
                  : profileCompletionPct === 100
                    ? 'Review profile'
                    : 'Continue profile'}
              </Button>
            </div>
            <div className="mt-5">
              <ProgressBar value={profileCompletionPct} />
            </div>
          </Card>

          {/* Available student requests */}
          <section>
            <div className="flex items-end justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold font-heading text-gray-900">
                  Available student requests
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Read-only preview. Unlock contact details by activating your
                  account.
                </p>
              </div>
              <span className="text-sm text-gray-500">
                {SAMPLE_REQUESTS.length} open requests
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SAMPLE_REQUESTS.map((req) => (
                <StudentRequestCard
                  key={req.id}
                  request={req}
                  contactLocked={contactLocked}
                />
              ))}
            </div>
          </section>

          {/* Activation section */}
          <ActivationSection />

          {activationStatus === 'awaiting_payment' ? (
            <Card className="p-6 border-amber-200 bg-amber-50">
              <h3 className="font-bold text-amber-900">
                Payment in progress
              </h3>
              <p className="mt-2 text-sm text-amber-800">
                We sent an M-Pesa STK push prompt to your phone. Complete the
                payment to unlock your account. If the prompt didn&apos;t
                arrive, you can{' '}
                <Link
                  href="/dashboard/activate"
                  className="font-semibold underline"
                >
                  retry
                </Link>
                .
              </p>
            </Card>
          ) : null}

          {activationStatus === 'suspended' ? (
            <Card className="p-6 border-red-200 bg-red-50">
              <h3 className="font-bold text-red-900">Account suspended</h3>
              <p className="mt-2 text-sm text-red-800">
                Your account has been suspended. Reach out to{' '}
                <a
                  href="mailto:[email protected]"
                  className="font-semibold underline"
                >
                  [email protected]
                </a>{' '}
                to resolve.
              </p>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}
