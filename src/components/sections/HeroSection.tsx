'use client';

import React from 'react';
import Image from 'next/image';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import SectionWrapper from '../ui/SectionWrapper';

export default function HeroSection() {
  return (
    <SectionWrapper className="relative min-h-screen flex items-center pt-32 pb-16 overflow-hidden">
      {/* Animated Background Patterns */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--color-purple-700)] rounded-full mix-blend-multiply filter blur-3xl animate-float opacity-30" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-[var(--color-amber-500)] rounded-full mix-blend-multiply filter blur-3xl animate-float opacity-30" style={{ animationDelay: '2s' }} />
        {/* Subtle geometric pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23111827' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` 
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center relative z-10">
        
        {/* Left Column - Content */}
        <div className="flex flex-col items-start space-y-8 animate-fade-in-up">
          <Badge variant="default" className="text-sm font-semibold">
            🇰🇪 Made for Kenyan Tutors
          </Badge>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold font-heading leading-[1.1] tracking-tight">
            Turn Your Kiswahili Into a <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-purple-700)] to-[var(--color-amber-500)]">
              Global Income.
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-600 max-w-xl leading-relaxed">
            Join thousands of Kenyans teaching Kiswahili to students around the world — and earn from the language you already speak every day.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Button href="/signup" size="lg" icon={
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            }>
              Become a Tutor
            </Button>
            <Button href="/login" variant="outline" size="lg">
              See Available Students
            </Button>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 text-sm font-medium text-gray-600 mt-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[var(--color-purple-700)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              No teaching degree required
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[var(--color-purple-700)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Work from anywhere
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[var(--color-purple-700)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Teach on your own schedule
            </div>
          </div>
        </div>

        {/* Right Column - Image */}
        <div className="relative animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
            <Image
              src="/images/hero.png"
              alt="Kenyan tutor teaching online"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
          
          {/* Floating Stat Cards */}
          <div className="absolute -top-6 -right-6 bg-white p-4 rounded-xl shadow-xl border border-gray-100 animate-float">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-[var(--color-purple-700)]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              </div>
              <div>
                <p className="font-bold text-gray-900">1,500+</p>
                <p className="text-xs text-gray-500">Tutors active</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-8 -left-6 bg-white p-4 rounded-xl shadow-xl border border-gray-100 animate-float" style={{ animationDelay: '3s' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-[var(--color-amber-500)]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.204 11h9.592M8.333 11c-.3-1.68-.3-3.32 0-5M8.333 11c.3 1.68.3 3.32 0 5m-5.129 0c.264 1.554.78 3.036 1.516 4.382M3.204 11c-.264-1.554-.78-3.036-1.516-4.382m5.129 9.382a10.012 10.012 0 009.592 0M8.333 21c-.3-1.68-.3-3.32 0-5m5.129 5c-.264-1.554-.78-3.036-1.516-4.382M12 21a9.004 9.004 0 008.796-8h-9.592m9.592 0c.264-1.554.78-3.036 1.516-4.382m-5.129-9.382a10.012 10.012 0 00-9.592 0m9.592 0c-.264 1.554-.78 3.036-1.516 4.382M12 3a9.004 9.004 0 00-8.796 8h9.592m-9.592 0c-.264 1.554-.78 3.036-1.516 4.382" /></svg>
              </div>
              <div>
                <p className="font-bold text-gray-900">30+</p>
                <p className="text-xs text-gray-500">Countries</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </SectionWrapper>
  );
}
