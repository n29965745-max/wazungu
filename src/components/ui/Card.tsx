import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hover?: boolean;
  glass?: boolean;
}

export default function Card({ 
  children, 
  hover = false, 
  glass = false, 
  className = '',
  ...props 
}: CardProps) {
  const baseStyles = "rounded-2xl border border-gray-200/50";
  const bgStyles = glass ? "bg-white/80 backdrop-blur-md" : "bg-white";
  const hoverStyles = hover ? "transition-all duration-300 hover:shadow-xl hover:-translate-y-1" : "shadow-md";

  return (
    <div className={`${baseStyles} ${bgStyles} ${hoverStyles} ${className}`} {...props}>
      {children}
    </div>
  );
}
