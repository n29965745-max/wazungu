'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import type { AvailabilitySlot } from '@/types/tutor';

export interface SaveProfileState {
  error?: string;
  ok?: boolean;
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
    })
    .eq('profile_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard');
  return { ok: true };
}
