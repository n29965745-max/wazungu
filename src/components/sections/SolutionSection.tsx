'use client';

import React from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function SolutionSection() {
  return (
    <SectionWrapper className="bg-gradient-to-b from-amber-50/50 to-white overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left: Content */}
        <div className="space-y-6 lg:pr-8">
          <Badge variant="highlight">THE SOLUTION</Badge>
          
          <h2 className="text-4xl sm:text-5xl font-bold font-heading text-gray-900 leading-tight">
            Meet <span className="text-[var(--color-purple-700)]">Cloud Workers</span>.
          </h2>
          
          <div className="space-y-4 text-lg text-gray-600 leading-relaxed">
            <p>
              A platform that connects Kenyan Kiswahili speakers with foreigners actively looking to learn the language.
            </p>
            <p>
              Whether you're a teacher, student, or simply fluent in Kiswahili — you can <span className="font-semibold text-gray-900">teach online</span> and <span className="font-semibold text-[var(--color-amber-500)]">get paid</span>.
            </p>
          </div>
          
          <div className="pt-4">
            <Button href="/signup" size="lg" icon={
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            }>
              Start Teaching Today
            </Button>
          </div>
        </div>
        
        {/* Right: Mockup */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-full perspective-1000">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-purple-700)]/5 to-[var(--color-amber-500)]/10 transform rounded-[2rem] rotate-3 scale-105" />
          
          <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 transform -rotate-2 hover:rotate-0 transition-transform duration-500">
            {/* Header */}
            <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="text-xs font-semibold text-gray-400">Cloud Workers Platform</div>
            </div>
            
            {/* Mock Profile Card */}
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-purple-100 overflow-hidden relative border-2 border-white shadow-sm shrink-0">
                  <div className="absolute inset-0 bg-[url('https://i.pravatar.cc/150?img=47')] bg-cover bg-center" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Sarah K.</h3>
                      <p className="text-sm text-[var(--color-purple-700)] font-medium">Native Kiswahili Tutor</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">KSh 1,200</div>
                      <div className="text-xs text-gray-500">per 50 min</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 mt-2 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg key={star} className="w-4 h-4 text-[var(--color-amber-400)]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="text-sm text-gray-600 font-medium ml-1">5.0 (24)</span>
                  </div>
                  
                  <div className="w-full bg-[var(--color-purple-700)] text-white text-sm font-medium py-2.5 rounded-xl text-center select-none">
                    Book Trial Session
                  </div>
                </div>
              </div>
            </div>
            
            {/* Mock Schedule */}
            <div className="mt-6">
              <h4 className="text-sm font-bold text-gray-900 mb-3">Available Times (EAT)</h4>
              <div className="flex gap-2">
                <div className="flex-1 bg-white border border-[var(--color-purple-200)] text-[var(--color-purple-700)] text-center py-2 rounded-lg text-xs font-semibold">14:00</div>
                <div className="flex-1 bg-[var(--color-purple-50)] border border-[var(--color-purple-200)] text-[var(--color-purple-700)] text-center py-2 rounded-lg text-xs font-semibold">15:00</div>
                <div className="flex-1 bg-white border border-gray-200 text-gray-400 text-center py-2 rounded-lg text-xs">16:00</div>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNGNUQ2ODIiLz48L3N2Zz4=')] opacity-50 z-0" />
          <div className="absolute -top-6 -right-6 w-32 h-32 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiMwRjc2NkUiLz48L3N2Zz4=')] opacity-20 z-0" />
        </div>

      </div>
    </SectionWrapper>
  );
}
