'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import type { AvailabilitySlot } from '@/types/tutor';

export type SaveProfileState = {
  error?: string;
  ok?: boolean;
} | null;

/**
 * Compute profile completion percentage from the saved fields.
 * Mirrors the client-side calculation in ProfileForm.tsx (8 buckets worth
 * 12.5% each → rounded to 25% increments).
 */
function computeCompletionPct(input: {
  profilePhotoUrl: string | null;
  headline: string;
  bio: string;
  languages: string[];
  experience: number | null;
  education: string;
  hourlyRate: number | null;
  availability: AvailabilitySlot[];
}): number {
  const filled = [
    Boolean(input.profilePhotoUrl),
    Boolean(input.headline.trim()),
    Boolean(input.bio.trim()) && input.bio.trim().length >= 30,
    input.languages.length > 0,
    input.experience != null && input.experience >= 0,
    Boolean(input.education.trim()),
    input.hourlyRate != null && input.hourlyRate > 0,
    input.availability.some((s) => s.startTime && s.endTime),
  ].filter(Boolean).length;
  if (filled >= 8) return 100;
  if (filled >= 6) return 75;
  if (filled >= 4) return 50;
  if (filled >= 2) return 25;
  return 0;
}

export async function saveTutorProfile(
  _prev: SaveProfileState,
  formData: FormData
): Promise<SaveProfileState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Not signed in.' };

  const headline = ((formData.get('headline') as string) ?? '').trim();
  const bio = ((formData.get('bio') as string) ?? '').trim();
  const languagesSpoken = ((formData.get('languages') as string) ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const teachingExperienceStr = (formData.get('experience') as string) ?? '';
  const teachingExperience =
    teachingExperienceStr === '' ? null : Number(teachingExperienceStr);
  const education = ((formData.get('education') as string) ?? '').trim();
  const certifications = ((formData.get('certifications') as string) ?? '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const hourlyRateStr = (formData.get('hourly_rate') as string) ?? '';
  const hourlyRateKsh =
    hourlyRateStr === '' ? null : Number(hourlyRateStr);
  const introVideoUrl = ((formData.get('video') as string) ?? '').trim();

  // Build availability from 14 individual time fields (7 days × start/end).
  const availability: AvailabilitySlot[] = [];
  for (let i = 0; i < 7; i++) {
    const startTime = (formData.get(`start_${i}`) as string) ?? '09:00';
    const endTime = (formData.get(`end_${i}`) as string) ?? '17:00';
    if (startTime && endTime) {
      availability.push({ dayOfWeek: i, startTime, endTime });
    }
  }

  // Fetch existing photo URL so it counts as "filled" in the completion
  // calc without forcing the user to re-upload it on every save.
  const { data: existing } = await supabase
    .from('tutors')
    .select('profile_photo_url')
    .eq('profile_id', user.id)
    .maybeSingle();

  const profileCompletionPct = computeCompletionPct({
    profilePhotoUrl: existing?.profile_photo_url ?? null,
    headline,
    bio,
    languages: languagesSpoken,
    experience: teachingExperience,
    education,
    hourlyRate: hourlyRateKsh,
    availability,
  });

  const { error } = await supabase
    .from('tutors')
    .update({
      headline,
      bio,
      languages_spoken: languagesSpoken,
      teaching_experience: teachingExperience,
      education,
      certifications,
      hourly_rate_ksh: hourlyRateKsh,
      availability_schedule: availability,
      intro_video_url: introVideoUrl || null,
      profile_completion_pct: profileCompletionPct,
    })
    .eq('profile_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard');

  // Hand the user off to the next step based on how complete the profile is.
  // 100% → straight into activation/payment. Otherwise → back to the
  // dashboard so they can see their updated progress bar / "Continue
  // profile" CTA.
  if (profileCompletionPct === 100) {
    redirect('/dashboard/activate');
  } else {
    redirect('/dashboard?welcome=1');
  }
}
