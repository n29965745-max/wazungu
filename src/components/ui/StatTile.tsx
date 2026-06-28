import React from 'react';

interface StatTileProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  accent?: 'purple' | 'green' | 'amber' | 'slate';
  href?: string;
}

const ACCENT_BG: Record<NonNullable<StatTileProps['accent']>, string> = {
  purple: 'bg-purple-100 text-[var(--color-purple-700)]',
  green: 'bg-green-100 text-[var(--color-green-700)]',
  amber: 'bg-amber-100 text-amber-700',
  slate: 'bg-slate-100 text-slate-700',
};

export default function StatTile({
  label,
  value,
  hint,
  icon,
  accent = 'purple',
  href,
}: StatTileProps) {
  const inner = (
    <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        {icon ? (
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${ACCENT_BG[accent]}`}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-3xl font-bold text-gray-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block">
        {inner}
      </a>
    );
  }
  return inner;
}
