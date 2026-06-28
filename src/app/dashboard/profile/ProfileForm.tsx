'use client';

import { useMemo, useState, useTransition } from 'react';
import Button from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import { Input, TextArea } from '@/components/ui/Field';
import type { AvailabilitySlot } from '@/types/tutor';

interface ProfileFormProps {
  initial: {
    headline: string;
    bio: string;
    languagesSpoken: string[];
    teachingExperienceYears: number | null;
    education: string;
    certifications: string[];
    hourlyRateKsh: number | null;
    availability: AvailabilitySlot[];
    introVideoUrl: string;
    profilePhotoUrl: string | null;
  };
}

const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export default function ProfileForm({ initial }: ProfileFormProps) {
  const [pending, startTransition] = useTransition();
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [headline, setHeadline] = useState(initial.headline);
  const [bio, setBio] = useState(initial.bio);
  const [languagesText, setLanguagesText] = useState(
    initial.languagesSpoken.join(', ')
  );
  const [experienceYears, setExperienceYears] = useState<string>(
    initial.teachingExperienceYears != null
      ? String(initial.teachingExperienceYears)
      : ''
  );
  const [education, setEducation] = useState(initial.education);
  const [certificationsText, setCertificationsText] = useState(
    initial.certifications.join('\n')
  );
  const [hourlyRate, setHourlyRate] = useState<string>(
    initial.hourlyRateKsh != null ? String(initial.hourlyRateKsh) : ''
  );
  const [introVideoUrl, setIntroVideoUrl] = useState(initial.introVideoUrl);
  const [profilePhotoUrl] = useState<string | null>(initial.profilePhotoUrl);

  // Availability state — keyed by dayOfWeek so we can build a 7-row grid.
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(
    initial.availability.length > 0
      ? initial.availability
      : DAYS.map((_, i) => ({
          dayOfWeek: i,
          startTime: '09:00',
          endTime: '17:00',
        }))
  );

  // Live completion: 8 required fields worth 12.5% each (rounded to 25%).
  // 0/2/4/6/8+ → 0/25/50/75/100%.
  const completionPct = useMemo(() => {
    const languages = languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const filledCount = [
      Boolean(profilePhotoUrl), // photo placeholder for now; counts if present
      Boolean(headline.trim()),
      Boolean(bio.trim()) && bio.trim().length >= 30,
      languages.length > 0,
      experienceYears !== '' && Number(experienceYears) >= 0,
      Boolean(education.trim()),
      hourlyRate !== '' && Number(hourlyRate) > 0,
      availability.some((s) => s.startTime && s.endTime),
    ].filter(Boolean).length;
    if (filledCount >= 8) return 100;
    if (filledCount >= 6) return 75;
    if (filledCount >= 4) return 50;
    if (filledCount >= 2) return 25;
    return 0;
  }, [
    profilePhotoUrl,
    headline,
    bio,
    languagesText,
    experienceYears,
    education,
    hourlyRate,
    availability,
  ]);

  function updateSlot(
    dayOfWeek: number,
    field: 'startTime' | 'endTime',
    value: string
  ) {
    setAvailability((prev) =>
      prev.map((s) =>
        s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s
      )
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSavedAt(null);

    startTransition(async () => {
      // Once the activation schema is in place (#11), this will call the
      // saveProfile server action with the structured payload. Until then
      // we just show a confirmation so the form is exercisable.
      const payload = {
        headline,
        bio,
        languagesSpoken: languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        teachingExperienceYears:
          experienceYears === '' ? null : Number(experienceYears),
        education,
        certifications: certificationsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        hourlyRateKsh: hourlyRate === '' ? null : Number(hourlyRate),
        availability,
        introVideoUrl: introVideoUrl.trim() || null,
        profileCompletionPct: completionPct,
      };
      // eslint-disable-next-line no-console
      console.info('[profile] would save', payload);
      setSavedAt(new Date().toLocaleTimeString());
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-8"
    >
      {/* Live progress bar at the top of the form */}
      <ProgressBar value={completionPct} />

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      {savedAt ? (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          ✅ Profile saved (locally — wire-up pending DB). Last saved at{' '}
          {savedAt}.
        </div>
      ) : null}

      {/* 1. Profile Photo */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Profile photo
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          A friendly photo builds trust. Square, at least 400×400.
        </p>
        <div className="mt-4 flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center text-[var(--color-purple-700)] font-bold text-2xl">
            {profilePhotoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={profilePhotoUrl}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <svg
                className="w-9 h-9"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            )}
          </div>
          <Button type="button" variant="outline" disabled>
            Upload photo (coming soon)
          </Button>
        </div>
      </section>

      {/* 2. Professional Headline */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Professional headline
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          A short tagline students see in search results.
        </p>
        <div className="mt-4">
          <Input
            id="headline"
            name="headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Native Kiswahili tutor · 8 years experience"
            maxLength={120}
            label="Headline"
          />
        </div>
      </section>

      {/* 3. Bio */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          About me
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Tell students about your teaching style, personality, and what makes
          lessons with you special (at least 30 characters).
        </p>
        <div className="mt-4">
          <TextArea
            id="bio"
            name="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Hi! I'm a Kiswahili tutor from Nairobi..."
            rows={5}
            label="Bio"
          />
          <p className="mt-1 text-xs text-gray-500">
            {bio.trim().length} / 30+ characters
          </p>
        </div>
      </section>

      {/* 4. Languages */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Languages spoken
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Separate each language with a comma (e.g. English, Kiswahili, French).
        </p>
        <div className="mt-4">
          <Input
            id="languages"
            name="languages"
            value={languagesText}
            onChange={(e) => setLanguagesText(e.target.value)}
            placeholder="English, Kiswahili"
            label="Languages"
          />
        </div>
      </section>

      {/* 5. Teaching Experience */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Teaching experience
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          How many years have you been teaching?
        </p>
        <div className="mt-4 max-w-xs">
          <Input
            id="experience"
            name="experience"
            type="number"
            inputMode="numeric"
            min={0}
            max={60}
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            placeholder="0"
            label="Years"
          />
        </div>
      </section>

      {/* 6. Education */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Education
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Highest relevant qualification.
        </p>
        <div className="mt-4">
          <Input
            id="education"
            name="education"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            placeholder="e.g. BA in Linguistics, University of Nairobi"
            label="Education"
          />
        </div>
      </section>

      {/* 7. Certifications (optional) */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Certifications <span className="text-gray-400 font-normal text-sm">(optional)</span>
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          One per line. TEFL, language proficiency tests, etc.
        </p>
        <div className="mt-4">
          <TextArea
            id="certifications"
            name="certifications"
            value={certificationsText}
            onChange={(e) => setCertificationsText(e.target.value)}
            placeholder="TEFL 120hr — 2022"
            rows={3}
            label="Certifications"
          />
        </div>
      </section>

      {/* 8. Hourly Rate */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Hourly rate
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Your rate in KES per 50-minute lesson.
        </p>
        <div className="mt-4 max-w-xs">
          <Input
            id="hourly-rate"
            name="hourly_rate"
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
            placeholder="1000"
            label="KSh per hour"
          />
        </div>
      </section>

      {/* 9. Availability Schedule */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Availability schedule
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Set your weekly availability (East Africa Time). Students book
          within these hours.
        </p>
        <div className="mt-4 space-y-2">
          {DAYS.map((day, idx) => {
            const slot = availability.find((s) => s.dayOfWeek === idx) ?? {
              dayOfWeek: idx,
              startTime: '09:00',
              endTime: '17:00',
            };
            return (
              <div
                key={day}
                className="grid grid-cols-1 sm:grid-cols-[120px_1fr_1fr] gap-3 items-center rounded-xl border border-gray-200 bg-white p-3"
              >
                <div className="font-medium text-gray-700">{day}</div>
                <div>
                  <label
                    htmlFor={`start-${idx}`}
                    className="block text-xs font-medium text-gray-500 mb-1"
                  >
                    From
                  </label>
                  <input
                    id={`start-${idx}`}
                    type="time"
                    value={slot.startTime}
                    onChange={(e) =>
                      updateSlot(idx, 'startTime', e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--color-purple-500)] focus:border-[var(--color-purple-500)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`end-${idx}`}
                    className="block text-xs font-medium text-gray-500 mb-1"
                  >
                    To
                  </label>
                  <input
                    id={`end-${idx}`}
                    type="time"
                    value={slot.endTime}
                    onChange={(e) =>
                      updateSlot(idx, 'endTime', e.target.value)
                    }
                    className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--color-purple-500)] focus:border-[var(--color-purple-500)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Introduction Video (optional) */}
      <section>
        <h2 className="text-lg font-bold font-heading text-gray-900">
          Introduction video <span className="text-gray-400 font-normal text-sm">(optional)</span>
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          A 30–60 second intro builds a lot of trust. YouTube or Vimeo link.
        </p>
        <div className="mt-4">
          <Input
            id="video"
            name="video"
            type="url"
            value={introVideoUrl}
            onChange={(e) => setIntroVideoUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            label="Video URL"
          />
        </div>
      </section>

      <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3 sm:justify-end">
        <Button type="submit" loading={pending} size="lg">
          Save profile
        </Button>
      </div>
    </form>
  );
}
