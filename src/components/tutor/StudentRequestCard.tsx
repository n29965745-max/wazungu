import type { StudentRequest } from '@/types/tutor';

interface StudentRequestCardProps {
  request: StudentRequest;
  contactLocked: boolean;
}

export default function StudentRequestCard({
  request,
  contactLocked,
}: StudentRequestCardProps) {
  const initials = request.studentName
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const levelLabel = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
  }[request.currentLevel];

  return (
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
      <header className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-[var(--color-purple-700)] font-bold">
          {initials || '?'}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900">{request.studentName}</h3>
          <p className="text-sm text-gray-500">{request.country}</p>
        </div>
      </header>

      <dl className="space-y-2 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-wide font-medium text-gray-500">
            Learning goal
          </dt>
          <dd className="text-gray-800">{request.learningGoal}</dd>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[120px]">
            <dt className="text-xs uppercase tracking-wide font-medium text-gray-500">
              Current level
            </dt>
            <dd className="text-gray-800">{levelLabel}</dd>
          </div>
          <div className="flex-1 min-w-[120px]">
            <dt className="text-xs uppercase tracking-wide font-medium text-gray-500">
              Preferred schedule
            </dt>
            <dd className="text-gray-800">{request.preferredSchedule}</dd>
          </div>
        </div>
      </dl>

      <footer>
        {contactLocked ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
            <svg
              className="w-4 h-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span className="font-medium">
              🔒 Contact Locked — Activate your account to interact.
            </span>
          </div>
        ) : (
          <button
            type="button"
            className="w-full rounded-xl bg-[var(--color-purple-700)] text-white px-4 py-3 text-sm font-semibold hover:bg-[var(--color-purple-800)] transition-colors"
          >
            Message Student
          </button>
        )}
      </footer>
    </article>
  );
}
