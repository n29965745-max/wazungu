import React from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function OnboardingSelectionPage() {
  return (
    <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-gray-900">How do you want to use Cloud Workers?</h2>
          <p className="text-gray-600 mt-4 text-lg">Choose your path to get started.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Tutor Choice */}
          <Card hover className="p-8 text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-purple-100 text-[var(--color-purple-700)] flex items-center justify-center mb-6">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14v6" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">I want to teach Kiswahili</h3>
            <p className="text-gray-600 mb-8 flex-1">
              Join as a tutor, set your own rates, and earn by teaching students worldwide.
            </p>
            <Button href="/onboarding/tutor" className="w-full">Continue as Tutor</Button>
          </Card>

          {/* Student Choice */}
          <Card hover className="p-8 text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-amber-100 text-[var(--color-amber-500)] flex items-center justify-center mb-6">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">I want to learn Kiswahili</h3>
            <p className="text-gray-600 mb-8 flex-1">
              Join as a student, browse native tutors, and start your learning journey.
            </p>
            <Button href="/onboarding/student" variant="secondary" className="w-full">Continue as Student</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
