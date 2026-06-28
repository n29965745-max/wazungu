'use client';

import React from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Button from '../ui/Button';

export default function FinalCTASection() {
  return (
    <SectionWrapper className="relative bg-gradient-to-br from-[var(--color-purple-900)] via-[var(--color-purple-800)] to-[var(--color-purple-900)] overflow-hidden">
      {/* Decorative patterns */}
      <div 
        className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-overlay" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` 
        }}
      />
      
      {/* Floating blobs */}
      <div className="absolute top-0 right-1/4 w-64 h-64 bg-[var(--color-amber-500)] rounded-full mix-blend-overlay filter blur-[100px] animate-float opacity-40" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-purple-300 rounded-full mix-blend-overlay filter blur-[100px] animate-float opacity-30" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 max-w-4xl mx-auto text-center py-10 lg:py-20">
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-heading text-white mb-8 leading-tight">
          The World Wants to Learn Kiswahili.<br />
          <span className="text-[var(--color-amber-400)]">Why Not Teach It?</span>
        </h2>
        
        <div className="space-y-2 text-xl sm:text-2xl text-purple-100 mb-12 font-medium">
          <p>Your language is valuable.</p>
          <p>Your knowledge matters.</p>
          <p className="text-white font-bold">Your next income opportunity could start today.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <Button 
            href="/signup"
            size="lg" 
            className="bg-[var(--color-amber-500)] text-gray-900 hover:bg-[var(--color-amber-400)] focus:ring-[var(--color-amber-500)] text-xl py-5 px-8 shadow-[0_0_30px_rgba(245,158,11,0.3)] hover:scale-105 transition-transform duration-300"
            icon={
              <svg className="w-6 h-6 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            }
          >
            Become a Tutor Today
          </Button>
          <Button 
            href="/login"
            size="lg" 
            variant="outline" 
            className="border-white/30 text-white hover:bg-white/10 hover:border-white focus:ring-white text-xl py-5 px-8 hover:scale-105 transition-all duration-300"
          >
            Explore Student Opportunities
          </Button>
        </div>
      </div>
    </SectionWrapper>
  );
}
