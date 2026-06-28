'use client';

import React, { useState } from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Badge from '../ui/Badge';

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "Do I need a teaching certificate?",
      a: "No! You don't need any formal teaching qualifications. If you're fluent in Kiswahili and can communicate well in English, you're qualified to teach. We provide resources to help you improve your teaching skills."
    },
    {
      q: "How do I get students?",
      a: "Students are listed directly on our platform. You can browse available student listings, see their learning goals, and connect with them. We also match tutors with students based on availability and teaching style."
    },
    {
      q: "How do I get paid?",
      a: "We support M-Pesa for Kenyan tutors, plus international payment methods including bank transfers and PayPal. Payments are processed securely after each completed session."
    },
    {
      q: "Can I teach part-time?",
      a: "Absolutely! Many of our tutors teach part-time alongside their studies or other jobs. You set your own schedule and availability. Even a few hours a week can generate meaningful income."
    },
    {
      q: "How much can I charge per session?",
      a: "You set your own rates! Most tutors charge between KSh 500 and KSh 3,000 per hour depending on their experience and the type of lessons. You can adjust your rates anytime."
    }
  ];

  return (
    <SectionWrapper id="faq" className="bg-white">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge>FAQ</Badge>
        <h2 className="text-3xl sm:text-4xl font-bold font-heading text-gray-900 mt-6 mb-4">
          Frequently Asked Questions
        </h2>
        <p className="text-lg text-gray-600">
          Got questions? We've got answers to help you get started.
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            
            return (
              <div 
                key={index} 
                className={`border rounded-2xl transition-all duration-300 ${isOpen ? 'border-[var(--color-purple-700)] bg-purple-50/30 shadow-md' : 'border-gray-200 hover:border-purple-300 bg-white'}`}
              >
                <button
                  className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                >
                  <span className={`text-lg font-bold pr-8 ${isOpen ? 'text-[var(--color-purple-700)]' : 'text-gray-900'}`}>
                    {faq.q}
                  </span>
                  <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${isOpen ? 'bg-[var(--color-purple-700)] text-white rotate-180' : 'bg-gray-100 text-gray-500'}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>
                
                <div 
                  className={`overflow-hidden transition-all duration-300 ease-in-out px-6 ${isOpen ? 'max-h-96 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}
                >
                  <p className="text-gray-600 leading-relaxed text-lg">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SectionWrapper>
  );
}
