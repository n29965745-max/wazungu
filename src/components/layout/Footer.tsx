'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 border-t-4 border-[var(--color-purple-700)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-8">
          {/* Brand */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Image
                src="/brand/cloudworkers-logo.webp"
                alt="Cloud Workers"
                width={180}
                height={38}
                className="h-9 w-auto brightness-0 invert"
              />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Cloud Workers connects businesses with skilled professionals and
              helps job seekers find remote and freelance opportunities. Hire
              with confidence.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-white font-bold mb-6 tracking-wide">Platform</h4>
            <ul className="space-y-4 text-sm">
              <li>
                <Link
                  href="/tutors"
                  className="hover:text-[var(--color-purple-300)] transition-colors"
                >
                  Browse Talent
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="hover:text-[var(--color-purple-300)] transition-colors"
                >
                  Become a Tutor
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-[var(--color-purple-300)] transition-colors"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="hover:text-[var(--color-purple-300)] transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="hover:text-[var(--color-purple-300)] transition-colors"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-16 pt-8 text-center text-sm text-gray-500">
          <p>
            &copy; {new Date().getFullYear()} Cloud Workers. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
