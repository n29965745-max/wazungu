'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export type OnboardingFormState = { error?: string } | null

type Role = 'tutor' | 'student'

function parseFirstName(formData: FormData): string | null {
  const v = (formData.get('firstName') as string | null)?.trim() ?? ''
  return v.length > 0 ? v : null
}
function parseLastName(formData: FormData): string | null {
  const v = (formData.get('lastName') as string | null)?.trim() ?? ''
  return v.length > 0 ? v : null
}

export async function submitTutorOnboarding(
  _prevState: OnboardingFormState,
  formData: FormData,
): Promise<OnboardingFormState> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const firstName = parseFirstName(formData)
  const lastName = parseLastName(formData)
  const bio = ((formData.get('bio') as string | null) ?? '').trim()
  const hourlyRateRaw = (formData.get('hourlyRate') as string | null) ?? ''
  const experienceRaw = (formData.get('experience') as string | null) ?? ''

  if (!firstName || !lastName) {
    return { error: 'First and last name are required.' }
  }
  if (!bio) {
    return { error: 'Please write a short bio so students can get to know you.' }
  }
  const hourlyRate = Number.parseInt(hourlyRateRaw, 10)
  if (!Number.isFinite(hourlyRate) || hourlyRate < 500) {
    return { error: 'Hourly rate must be at least KSh 500.' }
  }
  const yearsExperience = Number.parseInt(experienceRaw, 10)
  if (!Number.isFinite(yearsExperience) || yearsExperience < 0) {
    return { error: 'Years of experience must be 0 or more.' }
  }

  const role: Role = 'tutor'

  // Update profile (idempotent — uses the PK on profiles.id).
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ role, first_name: firstName, last_name: lastName })
    .eq('id', user.id)

  if (profileError) {
    return { error: `Could not save your profile: ${profileError.message}` }
  }

  // Upsert tutor row keyed by profile_id — this is what makes the form
  // idempotent. Re-submitting onboarding (e.g. after the user clicked the
  // button twice) would otherwise 500 on the PK conflict.
  const { error: tutorError } = await supabase
    .from('tutors')
    .upsert(
      {
        profile_id: user.id,
        bio,
        hourly_rate_ksh: hourlyRate,
        years_experience: yearsExperience,
      },
      { onConflict: 'profile_id' },
    )

  if (tutorError) {
    return { error: `Could not save your tutor profile: ${tutorError.message}` }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard?welcome=1')
}

export async function submitStudentOnboarding(
  _prevState: OnboardingFormState,
  formData: FormData,
): Promise<OnboardingFormState> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const firstName = parseFirstName(formData)
  const lastName = parseLastName(formData)
  const goals = ((formData.get('goals') as string | null) ?? '').trim()
  const level = (formData.get('level') as string | null) ?? ''

  if (!firstName || !lastName) {
    return { error: 'First and last name are required.' }
  }
  if (!goals) {
    return { error: 'Tell us a little about why you want to learn Kiswahili.' }
  }
  if (!['beginner', 'intermediate', 'advanced'].includes(level)) {
    return { error: 'Please pick a current Kiswahili level.' }
  }

  const role: Role = 'student'

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ role, first_name: firstName, last_name: lastName })
    .eq('id', user.id)

  if (profileError) {
    return { error: `Could not save your profile: ${profileError.message}` }
  }

  const { error: studentError } = await supabase
    .from('students')
    .upsert(
      {
        profile_id: user.id,
        learning_goal: goals,
        proficiency_level: level,
      },
      { onConflict: 'profile_id' },
    )

  if (studentError) {
    return { error: `Could not save your student profile: ${studentError.message}` }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard?welcome=1')
}
