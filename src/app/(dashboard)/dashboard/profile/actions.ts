'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import type { AvailabilitySlot } from '@/types/tutor';

export type SaveProfileState = {
  error?: string;
  ok?: boolean;
  warning?: string;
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

/**
 * True when the PostgREST error is a schema-cache / column-not-found.
 * When the live DB is missing columns added by migration 00005
 * (headline, languages_spoken, intro_video_url, profile_completion_pct, …)
 * PostgREST returns this shape. We use it to fall back to base-schema
 * fields instead of crashing the save.
 */
function isColumnNotFound(error: { message?: string } | null): boolean {
  const msg = (error?.message ?? '').toLowerCase();
  return (
    msg.includes("could not find the") ||
    msg.includes('column') && msg.includes('schema cache')
  );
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

  // ─── Pass 1: base-schema fields (migration 00000). These are always
  // present, so this update should always succeed.
  const basePayload = {
    bio,
    hourly_rate_ksh: hourlyRateKsh,
    years_experience: teachingExperience,
    // The base schema uses `video_url` (singular). The new schema uses
    // `intro_video_url`. We try `video_url` here as a safe fallback.
    video_url: introVideoUrl || null,
  };

  const { error: baseError } = await supabase
    .from('tutors')
    .update(basePayload)
    .eq('profile_id', user.id);

  if (baseError) {
    return { error: baseError.message };
  }

  // ─── Pass 2: new-schema fields (migration 00005). Each is independent
  // so a missing column on one doesn't block the others. We swallow
  // "column not found" errors and surface them as a single warning.
  const newSchemaUpdates: Array<{ label: string; payload: Record<string, unknown> }> = [
    { label: 'headline', payload: { headline } },
    { label: 'languages_spoken', payload: { languages_spoken: languagesSpoken } },
    { label: 'education', payload: { education } },
    { label: 'certifications', payload: { certifications } },
    { label: 'availability_schedule', payload: { availability_schedule: availability } },
    { label: 'intro_video_url', payload: { intro_video_url: introVideoUrl || null } },
    { label: 'profile_completion_pct', payload: { profile_completion_pct: profileCompletionPct } },
  ];

  const missing: string[] = [];
  for (const { label, payload } of newSchemaUpdates) {
    const { error } = await supabase
      .from('tutors')
      .update(payload)
      .eq('profile_id', user.id);
    if (error) {
      if (isColumnNotFound(error)) {
        missing.push(label);
      } else {
        return { error: error.message };
      }
    }
  }

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard');

  // If migration 00005 hasn't been applied to the live DB, none of the
  // new-schema columns will exist. Surface that to the user so they
  // know to run the migration (see docs/RUNBOOK.md).
  const warning =
    missing.length > 0
      ? `Saved the basic profile (bio, hourly rate, experience, video URL). ` +
        `Some extended fields couldn't be saved because the database schema is ` +
        `missing columns added by migration 00005 (${missing.join(', ')}). ` +
        `Run \`supabase db push\` or paste \`supabase/migrations/00005_activation_flow.sql\` ` +
        `into the Supabase SQL Editor to unlock them.`
      : undefined;

  // Hand the user off to the next step. Without profile_completion_pct
  // written, the activate page won't allow activation — the user needs
  // to run the migration to unlock that path. We still send them to
  // /dashboard so they see the welcome banner with their name. Pass the
  // warning through the query string so the dashboard can surface it.
  if (profileCompletionPct === 100 && missing.length === 0) {
    redirect('/dashboard/activate');
  } else if (warning) {
    redirect(`/dashboard?welcome=1&warning=${encodeURIComponent(warning)}`);
  } else {
    redirect('/dashboard?welcome=1');
  }
}
