import StudentRequestCard from './StudentRequestCard'
import type { StudentRequest } from '@/types/tutor'

interface StudentRequestsSectionProps {
  requests: StudentRequest[]
  isActive: boolean
}

export default function StudentRequestsSection({ requests, isActive }: StudentRequestsSectionProps) {
  const contactLocked = !isActive

  return (
    <section data-od-id="student-requests">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Available student requests</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isActive
              ? 'Open requests matching your profile.'
              : 'Read-only preview. Activate your account to contact students.'}
          </p>
        </div>
        <span className="text-xs uppercase tracking-wide text-slate-400">
          {requests.length} open
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {requests.map((req) => (
          <StudentRequestCard key={req.id} request={req} contactLocked={contactLocked} />
        ))}
      </div>
    </section>
  )
}
