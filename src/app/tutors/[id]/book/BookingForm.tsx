'use client'

import { useActionState } from 'react'
import Button from '@/components/ui/Button'
import { Input, TextArea, Select } from '@/components/ui/Field'
import { createBooking, type BookingFormState } from './actions'

const durationOptions = [
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '60 minutes' },
  { value: '90', label: '90 minutes' },
  { value: '120', label: '120 minutes' },
]

const initialState: BookingFormState = null

interface BookingFormProps {
  tutorId: string
  tutorName: string
  hourlyRate: number | null
}

// Build the default scheduled_at as a local-time ISO-ish string for the
// datetime-local input. datetime-local wants YYYY-MM-DDTHH:mm with no
// timezone suffix.
function defaultScheduledAt(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000) // tomorrow
  d.setMinutes(0, 0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function BookingForm({ tutorId, tutorName, hourlyRate }: BookingFormProps) {
  const [state, formAction, pending] = useActionState(createBooking, initialState)

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="tutorId" value={tutorId} />

      {state?.error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      ) : null}

      <Input
        id="scheduledAt"
        name="scheduledAt"
        type="datetime-local"
        label="Proposed date and time"
        defaultValue={defaultScheduledAt()}
        required
      />

      <Select
        id="duration"
        name="duration"
        label="Lesson length"
        defaultValue="60"
        options={durationOptions}
        required
      />

      <TextArea
        id="note"
        name="note"
        label="What would you like to focus on?"
        rows={4}
        placeholder={`Hi ${tutorName.split(' ')[0]}, I'd like help with…`}
        hint="Optional. Up to 500 characters."
      />

      <div className="rounded-lg bg-slate-50 border border-gray-200 px-4 py-3 text-sm text-gray-700">
        <p>
          You'll send a request to <span className="font-semibold">{tutorName}</span>. They'll
          confirm or decline before you're charged.
        </p>
        {hourlyRate ? (
          <p className="mt-1 text-xs text-gray-500">
            Estimated cost: KSh {hourlyRate.toLocaleString()} per hour (final price depends on
            actual lesson length).
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button type="button" variant="ghost" href={`/tutors/${tutorId}`}>
          Cancel
        </Button>
        <Button type="submit" loading={pending} className="text-lg px-8 py-4">
          Send booking request
        </Button>
      </div>
    </form>
  )
}
