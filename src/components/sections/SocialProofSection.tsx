'use client';

import React from 'react';
import Image from 'next/image';
import SectionWrapper from '../ui/SectionWrapper';
import Carousel from '../ui/Carousel';
import AnimatedCounter from '../ui/AnimatedCounter';

export default function SocialProofSection() {
  const testimonials = [
    {
      image: "/images/testimonial-jane.png",
      quote: "I never imagined my Kiswahili could pay my bills. Cloud Workers changed everything for me.",
      name: "Jane Wanjiku",
      location: "Nairobi, Kenya",
      stars: 5
    },
    {
      image: "/images/testimonial-brian.png",
      quote: "I found my first international student within one week. The platform makes it so easy to connect.",
      name: "Brian Ochieng",
      location: "Nakuru, Kenya",
      stars: 5
    },
    {
      image: "/images/testimonial-mary.png",
      quote: "Teaching online gave me financial freedom I never thought possible. I earn more than my previous job.",
      name: "Mary Njeri",
      location: "Kirinyaga, Kenya",
      stars: 5
    }
  ];

  return (
    <>
      {/* Stats Bar */}
      <section className="bg-gradient-to-r from-[var(--color-purple-800)] to-[var(--color-purple-700)] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-purple-600/50 text-center">
            <div className="py-4 md:py-0">
              <div className="text-4xl sm:text-5xl font-bold text-white mb-2">
                <AnimatedCounter target={1500} suffix="+" />
              </div>
              <div className="text-purple-200 font-medium tracking-wide text-sm uppercase">Kenyan Tutors Joined</div>
            </div>
            <div className="py-4 md:py-0">
              <div className="text-4xl sm:text-5xl font-bold text-[var(--color-amber-400)] mb-2">
                <AnimatedCounter target={30} suffix="+" />
              </div>
              <div className="text-purple-200 font-medium tracking-wide text-sm uppercase">Countries Represented</div>
            </div>
            <div className="py-4 md:py-0">
              <div className="text-4xl sm:text-5xl font-bold text-white mb-2">
                <AnimatedCounter target={10000} suffix="+" />
              </div>
              <div className="text-purple-200 font-medium tracking-wide text-sm uppercase">Hours of Learning Delivered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <SectionWrapper id="social-proof" className="bg-white">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-gray-900">
            Hear From Our Tutors
          </h2>
        </div>

        <div className="relative z-10 w-full max-w-[1400px] mx-auto">
          <Carousel>
            {testimonials.map((t, index) => (
              <div 
                key={index} 
                className="bg-white rounded-2xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative h-full flex flex-col"
              >
                {/* Large decorative quote mark */}
                <div className="absolute top-4 right-6 text-7xl font-serif text-purple-50 leading-none pointer-events-none">"</div>
                
                {/* Stars */}
                <div className="flex gap-1 mb-6">
                  {[...Array(t.stars)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-[var(--color-amber-500)]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>

                <p className="text-gray-700 italic text-lg leading-relaxed relative z-10 mb-8 flex-grow">
                  "{t.quote}"
                </p>

                <div className="flex items-center gap-4 mt-auto">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-purple-100 shrink-0">
                    <Image src={t.image} alt={t.name} fill className="object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{t.name}</h4>
                    <p className="text-sm text-gray-500">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </Carousel>
        </div>
      </SectionWrapper>
    </>
  );
}
