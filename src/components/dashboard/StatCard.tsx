import type { ReactNode } from 'react'

export type AccentColor = 'green' | 'amber' | 'slate' | 'purple'

const ACCENT_BG: Record<AccentColor, string> = {
  green: 'bg-green-50 text-green-700',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-700',
  purple: 'bg-purple-50 text-purple-700',
}

interface StatCardProps {
  icon: ReactNode
  label: string
  value: string | number
  hint?: string
  accent?: AccentColor
}

export default function StatCard({ icon, label, value, hint, accent = 'slate' }: StatCardProps) {
  return (
    <div
      className="bg-white border border-slate-200 rounded-[10px] p-5 transition-shadow hover:shadow-sm"
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 ${ACCENT_BG[accent]}`}
      >
        {icon}
      </div>
      <div className="text-[26px] font-semibold tracking-tight text-slate-900 leading-none">
        {value}
      </div>
      <div className="mt-1 text-xs uppercase tracking-wide text-slate-500">{label}</div>
      {hint ? <div className="mt-1 text-xs text-slate-400">{hint}</div> : null}
    </div>
  )
}
