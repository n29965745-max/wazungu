'use client';

import React, { useEffect, useRef, useState } from 'react';

interface SectionWrapperProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  dark?: boolean;
}

export default function SectionWrapper({
  children,
  className = '',
  id,
  dark = false
}: SectionWrapperProps) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -100px 0px" }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const baseStyles = "w-full py-20 sm:py-28 overflow-hidden transition-colors duration-300";
  const bgStyles = dark ? "bg-gray-900 text-white" : "bg-transparent";
  const innerBase = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
  
  // Animation classes handled via conditional rendering to trigger reflow
  const animationStyles = isVisible 
    ? "opacity-100 translate-y-0" 
    : "opacity-0 translate-y-8";

  return (
    <section 
      ref={sectionRef} 
      id={id} 
      className={`${baseStyles} ${bgStyles} ${className}`}
    >
      <div className={`${innerBase} ${animationStyles} transition-all duration-700 ease-out`}>
        {children}
      </div>
    </section>
  );
}
