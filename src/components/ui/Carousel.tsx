'use client';

import React, { useRef } from 'react';

interface CarouselProps {
  children: React.ReactNode;
}

export default function Carousel({ children }: CarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth;
      scrollRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative w-full group">
      {/* Navigation Buttons (visible on hover or focus for desktop, hidden on touch) */}
      <button 
        onClick={scrollLeft}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 sm:-translate-x-6 z-20 w-12 h-12 bg-white rounded-full shadow-lg border border-gray-100 flex items-center justify-center text-[var(--color-purple-700)] opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 hover:bg-purple-50 hover:scale-110 active:scale-95 hidden sm:flex"
        aria-label="Scroll left"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
      </button>

      <button 
        onClick={scrollRight}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 sm:translate-x-6 z-20 w-12 h-12 bg-white rounded-full shadow-lg border border-gray-100 flex items-center justify-center text-[var(--color-purple-700)] opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 hover:bg-purple-50 hover:scale-110 active:scale-95 hidden sm:flex"
        aria-label="Scroll right"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
      </button>

      {/* Scrollable Container */}
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-8 pt-4 w-full"
        style={{ scrollBehavior: 'smooth' }}
      >
        {React.Children.map(children, (child, index) => (
          <div key={index} className="snap-center shrink-0 w-full md:w-1/2 lg:w-1/3 px-4">
            <div className="w-full h-full">
              {child}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
