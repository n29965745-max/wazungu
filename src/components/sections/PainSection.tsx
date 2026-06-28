'use client';

import React from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Carousel from '../ui/Carousel';

export default function PainSection() {
  const painPoints = [
    { text: 'No jobs after graduation' },
    { text: 'Limited opportunities in rural areas' },
    { text: 'Valuable language skills going unused' },
    { text: 'Dependence on traditional employment' },
  ];

  return (
    <SectionWrapper dark className="relative overflow-hidden">
      {/* Dark overlay pattern */}
      <div 
        className="absolute inset-0 opacity-[0.02] pointer-events-none" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 20.5V18H0v-2h20v-2H0v-2h20v-2H0V8h20V6H0V4h20V2H0V0h22v20h2V0h2v20h2V0h2v20h2V0h2v20h2V0h2v20h2v2H20v-1.5zM0 20h2v20H0V20zm4 0h2v20H4V20zm4 0h2v20H8V20zm4 0h2v20h-2V20zm4 0h2v20h-2V20zm4 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2zm0 4h20v2H20v-2z' fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")` 
        }}
      />
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading mb-16 leading-tight">
          Millions of Kenyans Speak Kiswahili.<br />
          <span className="text-gray-400">Very Few Earn From It.</span>
        </h2>

        <div className="mb-16 relative z-10 w-full">
          <Carousel>
            {painPoints.map((point, index) => (
              <div 
                key={index} 
                className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 flex items-start gap-4 text-left transition-transform hover:-translate-y-1 h-full"
              >
                <div className="shrink-0 w-8 h-8 rounded-full bg-red-900/30 text-red-500 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </div>
                <p className="text-gray-300 font-medium text-lg leading-relaxed">{point.text}</p>
              </div>
            ))}
          </Carousel>
        </div>

        <div className="max-w-3xl mx-auto">
          <p className="text-xl sm:text-2xl text-gray-300 font-medium leading-relaxed">
            What if the language you've spoken your entire life could become your <span className="relative inline-block text-white font-bold whitespace-nowrap"><span className="relative z-10 px-2">next source of income?</span><span className="absolute bottom-1 left-0 w-full h-3 bg-[var(--color-amber-500)]/40 -rotate-1 z-0"></span></span>
          </p>
        </div>
      </div>
    </SectionWrapper>
  );
}
