'use client'

import { useActionState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Input, TextArea } from '@/components/ui/Field'
import { submitTutorOnboarding, type OnboardingFormState } from '../actions'

const initialState: OnboardingFormState = null

export default function TutorOnboardingPage() {
  const [state, formAction, pending] = useActionState(submitTutorOnboarding, initialState)

  return (
    <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold font-heading text-gray-900">Complete Your Tutor Profile</h2>
          <p className="text-gray-600 mt-2">Tell us about yourself so students can find you.</p>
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

            <TextArea
              id="bio"
              name="bio"
              label="Bio (Introduce yourself to students)"
              rows={4}
              placeholder="Hi, I'm..."
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Input id="hourlyRate" name="hourlyRate" type="number" label="Hourly Rate (KSh)" min={500} step={100} defaultValue={1000} required />
              <Input id="experience" name="experience" type="number" label="Years of Experience" min={0} defaultValue={0} required />
            </div>

            <div className="pt-6">
              <Button type="submit" loading={pending} className="w-full text-lg py-4">
                Save Profile & Continue
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
