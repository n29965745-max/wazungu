import React from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  showLabel?: boolean;
}

export default function ProgressBar({
  value,
  className = '',
  showLabel = true,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const isComplete = clamped === 100;
  return (
    <div className={className}>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isComplete ? 'bg-green-500' : 'bg-[var(--color-purple-600)]'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel ? (
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="font-medium text-gray-600">
            {isComplete ? '✅ Profile Completed' : 'Profile completion'}
          </span>
          <span
            className={`font-bold ${
              isComplete ? 'text-green-700' : 'text-[var(--color-purple-700)]'
            }`}
          >
            {clamped}%
          </span>
        </div>
      ) : null}
    </div>
  );
}
