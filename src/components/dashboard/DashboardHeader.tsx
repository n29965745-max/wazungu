import StatusBadge from '@/components/ui/StatusBadge'
import type { TutorActivationStatus } from '@/types/tutor'

interface DashboardHeaderProps {
  firstName: string | null
  activationStatus: TutorActivationStatus
}

export default function DashboardHeader({ firstName, activationStatus }: DashboardHeaderProps) {
  const greeting = firstName?.trim() || 'tutor'
  const isActive = activationStatus === 'active'

  return (
    <header
      data-od-id="topbar"
      className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pt-14 lg:pt-0"
    >
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-slate-900 leading-tight">
          Karibu, {greeting} <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500 max-w-xl">
          {isActive
            ? 'Your profile is live. Students around the world can find and book lessons with you.'
            : 'Complete your profile and activate your account to start teaching Kiswahili students.'}
        </p>
      </div>
      <div className="hidden sm:block">
        <StatusBadge status={activationStatus} />
      </div>
    </header>
  )
}
