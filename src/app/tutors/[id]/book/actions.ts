'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export type BookingFormState = { error?: string } | null

const ALLOWED_DURATIONS = [30, 45, 60, 90, 120] as const
type AllowedDuration = (typeof ALLOWED_DURATIONS)[number]

function parseDuration(value: string | null): AllowedDuration | null {
  if (!value) return null
  const n = Number.parseInt(value, 10)
  return (ALLOWED_DURATIONS as readonly number[]).includes(n) ? (n as AllowedDuration) : null
}

function parseScheduledAt(value: string | null): Date | null {
  if (!value) return null
  // datetime-local gives "YYYY-MM-DDTHH:mm" without timezone; interpret as
  // local time and convert to a Date.
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return d
}

export async function createBooking(
  _prevState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const tutorId = (formData.get('tutorId') as string | null)?.trim()
  if (!tutorId) {
    return { error: 'Missing tutor reference.' }
  }

  const scheduledRaw = (formData.get('scheduledAt') as string | null) ?? ''
  const durationRaw = (formData.get('duration') as string | null) ?? ''
  const note = ((formData.get('note') as string | null) ?? '').trim()

  const scheduledAt = parseScheduledAt(scheduledRaw)
  if (!scheduledAt) {
    return { error: 'Please pick a valid date and time.' }
  }
  if (scheduledAt.getTime() <= Date.now()) {
    return { error: 'Please pick a time in the future.' }
  }
  const duration = parseDuration(durationRaw)
  if (!duration) {
    return { error: 'Please pick a lesson length.' }
  }
  if (note.length > 500) {
    return { error: 'Note must be 500 characters or fewer.' }
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?message=Please%20sign%20in%20to%20book%20a%20lesson`)
  }

  // Verify the viewer is a student before attempting the insert — the RLS
  // policy would reject it anyway, but a friendly error is better.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (profile?.role !== 'student') {
    return { error: 'Only student accounts can book lessons.' }
  }

  // Also confirm the tutor exists and is available.
  const { data: tutor } = await supabase
    .from('tutors')
    .select('is_available')
    .eq('profile_id', tutorId)
    .maybeSingle()
  if (!tutor || tutor.is_available === false) {
    return { error: 'This tutor is not accepting bookings.' }
  }

  const { error } = await supabase.from('bookings').insert({
    student_id: user.id,
    tutor_id: tutorId,
    scheduled_at: scheduledAt.toISOString(),
    duration_minutes: duration,
    note: note || null,
  })

  if (error) {
    return { error: `Could not create booking: ${error.message}` }
  }

  revalidatePath('/dashboard')
  redirect('/dashboard?booked=1')
}
