'use client';

import React from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Badge from '../ui/Badge';

export default function HowItWorksSection() {
  const steps = [
    {
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
      ),
      color: "from-purple-500 to-purple-700",
      title: "Create Your Profile",
      desc: "Sign up for free and build your tutor profile. Add your skills, experience, and availability."
    },
    {
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      ),
      color: "from-amber-400 to-amber-600",
      title: "Browse Students",
      desc: "Explore student listings from around the world. Find learners who match your teaching style."
    },
    {
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      ),
      color: "from-green-500 to-green-700",
      title: "Activate Your Account",
      desc: "Complete your profile verification and set your teaching rates. You're ready to go."
    },
    {
      icon: (
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      ),
      color: "from-purple-600 to-purple-800",
      title: "Start Earning",
      desc: "Begin teaching sessions and receive secure payments directly to your M-Pesa or bank account."
    }
  ];

  return (
    <SectionWrapper id="how-it-works" className="bg-white">
      <div className="text-center mb-16">
        <Badge>HOW IT WORKS</Badge>
        <h2 className="text-3xl sm:text-4xl font-bold font-heading text-gray-900 mt-6">
          Start Teaching in 4 Simple Steps
        </h2>
      </div>

      <div className="relative">
        {/* Connecting Line (Desktop) */}
        <div className="hidden lg:block absolute top-12 left-[10%] right-[10%] h-0.5 bg-gray-100 z-0">
          <div className="h-full bg-gradient-to-r from-purple-500 via-amber-500 to-purple-700 w-0 animate-[draw-line_2s_ease-out_forwards]" style={{ animationDelay: '500ms' }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center group">
              {/* Icon Circle */}
              <div className="relative mb-6">
                <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110 duration-300`}>
                  {step.icon}
                </div>
                {/* Step Number Badge */}
                <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white text-gray-900 font-bold flex items-center justify-center shadow-md border border-gray-100">
                  {index + 1}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed px-4">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
