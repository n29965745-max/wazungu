'use client'

import { useActionState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Input, TextArea, Select } from '@/components/ui/Field'
import { submitStudentOnboarding, type OnboardingFormState } from '../actions'

const levelOptions = [
  { value: 'beginner', label: 'Beginner (Little to no knowledge)' },
  { value: 'intermediate', label: 'Intermediate (Can hold basic conversations)' },
  { value: 'advanced', label: 'Advanced (Fluent but want to improve)' },
]

const initialState: OnboardingFormState = null

export default function StudentOnboardingPage() {
  const [state, formAction, pending] = useActionState(submitStudentOnboarding, initialState)

  return (
    <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold font-heading text-gray-900">Complete Your Student Profile</h2>
          <p className="text-gray-600 mt-2">Help tutors understand your learning goals.</p>
        </div>

        <Card className="p-8 shadow-xl">
          {state?.error ? (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {state.error}
            </div>
          ) : null}

          <form action={formAction} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input id="firstName" name="firstName" type="text" label="First Name" autoComplete="given-name" required />
              <Input id="lastName" name="lastName" type="text" label="Last Name" autoComplete="family-name" required />
            </div>

            <Select
              id="level"
              name="level"
              label="Current Kiswahili Level"
              defaultValue="beginner"
              options={levelOptions}
              required
            />

            <TextArea
              id="goals"
              name="goals"
              label="Why do you want to learn Kiswahili?"
              rows={4}
              placeholder="Travel, business, family, etc..."
              required
            />

            <div className="pt-6">
              <Button type="submit" variant="secondary" loading={pending} className="w-full text-lg py-4">
                Save Profile & Continue
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
