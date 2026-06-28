'use client';

import React, { useState } from 'react';
import SectionWrapper from '../ui/SectionWrapper';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function EarningsCalculator() {
  const [students, setStudents] = useState(5);
  const [sessions, setSessions] = useState(2);
  const [rate, setRate] = useState(1000);

  // Calculations
  const weeklyEarnings = students * sessions * rate;
  const monthlyEarnings = weeklyEarnings * 4;
  const yearlyEarnings = monthlyEarnings * 12;
  const usdMonthly = Math.round(monthlyEarnings / 130); // Approx conversion

  // Formatting
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-KE').format(amount);
  };

  // Progress Bar Level (0-100) based on max potential (20 * 5 * 3000 * 4 = 1.2M)
  // Let's make the visual bar more encouraging by setting a lower 'max' for the bar
  const visualMax = 200000; 
  const progressPercent = Math.min((monthlyEarnings / visualMax) * 100, 100);

  return (
    <SectionWrapper className="bg-slate-50 relative">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiMwRjc2NkUiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] z-0" />
      
      <div className="text-center max-w-3xl mx-auto mb-16 relative z-10">
        <Badge variant="highlight">EARNINGS CALCULATOR</Badge>
        <h2 className="text-3xl sm:text-4xl font-bold font-heading text-gray-900 mt-6 mb-4">
          See How Much You Could Earn
        </h2>
        <p className="text-lg text-gray-600">
          Adjust the sliders below to estimate your potential monthly income as a Kiswahili tutor.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 relative z-10 max-w-6xl mx-auto">
        
        {/* Left: Controls */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 lg:p-10 shadow-lg border border-gray-100">
          <div className="space-y-10">
            {/* Slider 1 */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <label className="font-bold text-gray-900 text-lg">Students per week</label>
                <div className="text-2xl font-bold text-[var(--color-purple-700)]">{students}</div>
              </div>
              <input 
                type="range" 
                min="1" 
                max="20" 
                value={students}
                onChange={(e) => setStudents(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--color-amber-500)]"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2 font-medium">
                <span>1</span>
                <span>20</span>
              </div>
            </div>

            {/* Slider 2 */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <label className="font-bold text-gray-900 text-lg">Sessions per student (weekly)</label>
                <div className="text-2xl font-bold text-[var(--color-purple-700)]">{sessions}</div>
              </div>
              <input 
                type="range" 
                min="1" 
                max="5" 
                value={sessions}
                onChange={(e) => setSessions(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--color-amber-500)]"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2 font-medium">
                <span>1</span>
                <span>5</span>
              </div>
            </div>

            {/* Slider 3 */}
            <div>
              <div className="flex justify-between items-end mb-4">
                <label className="font-bold text-gray-900 text-lg">Rate per hour (KSh)</label>
                <div className="text-2xl font-bold text-[var(--color-purple-700)]">{formatMoney(rate)}</div>
              </div>
              <input 
                type="range" 
                min="500" 
                max="3000" 
                step="100"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--color-amber-500)]"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2 font-medium">
                <span>KSh 500</span>
                <span>KSh 3,000</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-5 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-purple-700)] to-[var(--color-purple-900)] rounded-3xl transform rotate-2 translate-x-2 translate-y-2" />
          <div className="relative bg-white rounded-3xl p-8 lg:p-10 shadow-xl border-2 border-[var(--color-purple-700)] h-full flex flex-col">
            
            <h3 className="text-gray-500 font-bold uppercase tracking-wider text-sm mb-2">Estimated Monthly Earnings</h3>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-2xl font-bold text-gray-400">KSh</span>
              <span className="text-5xl sm:text-6xl font-bold text-[var(--color-purple-700)] tracking-tight transition-all duration-300">
                {formatMoney(monthlyEarnings)}
              </span>
            </div>
            <div className="text-sm font-medium text-gray-400 mb-8">
              ≈ ${formatMoney(usdMonthly)} USD
            </div>

            {/* Visual Bar */}
            <div className="mb-8">
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[var(--color-amber-400)] to-[var(--color-amber-500)] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-4 mb-10 flex-grow">
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-600 font-medium">Weekly Income</span>
                <span className="font-bold text-gray-900">KSh {formatMoney(weeklyEarnings)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-600 font-medium">Yearly Income</span>
                <span className="font-bold text-gray-900">KSh {formatMoney(yearlyEarnings)}</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-gray-600 font-medium">Total Hours/Week</span>
                <span className="font-bold text-gray-900">{students * sessions} hrs</span>
              </div>
            </div>

            <Button href="/signup" size="lg" className="w-full text-lg shadow-lg shadow-purple-700/20">
              Start Earning Today
            </Button>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
