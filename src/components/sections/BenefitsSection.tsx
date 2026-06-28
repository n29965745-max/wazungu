'use client';

import React from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Badge from '../ui/Badge';
import Carousel from '../ui/Carousel';

export default function BenefitsSection() {
  const benefits = [
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
      title: "Earn From Home",
      desc: "No commute, no office. Teach from the comfort of your home or anywhere with internet.",
      color: "text-purple-700 bg-purple-100"
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
      title: "Flexible Schedule",
      desc: "You choose when to teach. Morning, evening, weekends — it's your call.",
      color: "text-amber-600 bg-amber-100"
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>,
      title: "Teach From Any Device",
      desc: "Use your phone, tablet, or laptop. All you need is a stable internet connection.",
      color: "text-green-700 bg-green-100"
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      title: "Reach Global Students",
      desc: "Connect with learners from over 30 countries who want to learn Kiswahili.",
      color: "text-blue-700 bg-blue-100"
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
      title: "Build Your Career",
      desc: "Grow your reputation, get reviews, and build a sustainable teaching career online.",
      color: "text-purple-700 bg-purple-100"
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
      title: "Secure Payments",
      desc: "Get paid safely via M-Pesa, bank transfer, or international payment methods.",
      color: "text-purple-700 bg-purple-100"
    }
  ];

  return (
    <SectionWrapper id="benefits" className="bg-slate-50 relative overflow-hidden">
      {/* Decorative background blob */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-purple-50 blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-amber-50 blur-3xl opacity-60 pointer-events-none" />

      <div className="text-center max-w-3xl mx-auto mb-16 relative z-10">
        <Badge>WHY JOIN US</Badge>
        <h2 className="text-3xl sm:text-4xl font-bold font-heading text-gray-900 mt-6 mb-4">
          Everything You Need to Teach and Earn
        </h2>
        <p className="text-lg text-gray-600">
          Cloud Workers gives you the tools, students, and support to build your online teaching career.
        </p>
      </div>

      <div className="relative z-10 w-full">
        <Carousel>
          {benefits.map((benefit, index) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group h-full flex flex-col"
            >
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${benefit.color}`}>
                {benefit.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[var(--color-purple-700)] transition-colors">{benefit.title}</h3>
              <p className="text-gray-600 leading-relaxed flex-grow">{benefit.desc}</p>
            </div>
          ))}
        </Carousel>
      </div>
    </SectionWrapper>
  );
}
