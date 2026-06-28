import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'highlight';
  className?: string;
}

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  const baseStyles = "inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition-colors";
  
  const variants = {
    default: "bg-purple-50 text-[var(--color-purple-700)] border border-purple-200/50",
    highlight: "bg-amber-50 text-[var(--color-amber-500)] border border-amber-200/50"
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
