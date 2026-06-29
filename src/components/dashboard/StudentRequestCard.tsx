import { IconLock } from './icons'
import type { StudentRequest } from '@/types/tutor'

interface StudentRequestCardProps {
  request: StudentRequest
  contactLocked: boolean
}

export default function StudentRequestCard({ request, contactLocked }: StudentRequestCardProps) {
  return (
    <article
      data-od-id="student-request"
      className="bg-white border border-slate-200 rounded-[10px] p-5 flex flex-col gap-3 hover:shadow-sm transition-shadow"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900 truncate">{request.studentName}</h3>
          <span className="text-sm text-slate-500 whitespace-nowrap">{request.country}</span>
        </div>
        <p className="mt-1 text-sm text-slate-600">{request.learningGoal}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="inline-block bg-slate-100 text-slate-700 rounded-full px-2 py-0.5 capitalize">
          {request.currentLevel}
        </span>
        <span>{request.preferredSchedule}</span>
      </div>

      <div className="flex gap-2 pt-2 mt-auto">
        <a
          href="#"
          className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
        >
          View details
        </a>
        {contactLocked ? (
          <span
            title="Activate your account to contact students."
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-dashed border-slate-200 text-slate-400 cursor-not-allowed"
          >
            <IconLock className="w-4 h-4" />
            Activate to contact
          </span>
        ) : (
          <a
            href="#"
            className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-semibold rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors"
          >
            Message student
          </a>
        )}
      </div>
    </article>
  )
}
