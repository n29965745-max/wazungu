import React from 'react';
import Navbar from '@/components/layout/Navbar';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col pt-24 pb-12">
        {children}
      </div>
    </div>
  );
}
