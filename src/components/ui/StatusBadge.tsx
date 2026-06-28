import React from 'react';
import type { TutorActivationStatus } from '@/types/tutor';

interface StatusBadgeProps {
  status: TutorActivationStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  TutorActivationStatus,
  { label: string; classes: string; icon?: React.ReactNode }
> = {
  new: {
    label: 'New',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  profile_incomplete: {
    label: 'Profile Incomplete',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  awaiting_payment: {
    label: 'Awaiting Payment',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  active: {
    label: 'Active',
    classes: 'bg-green-50 text-green-800 border-green-200',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  suspended: {
    label: 'Suspended',
    classes: 'bg-red-50 text-red-800 border-red-200',
  },
};

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cfg.classes} ${className}`.trim()}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}
