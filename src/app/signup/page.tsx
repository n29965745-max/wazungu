'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signup, type AuthFormState } from '../login/actions'
import Button from '@/components/ui/Button'
import Navbar from '@/components/layout/Navbar'
import Badge from '@/components/ui/Badge'
import { Input } from '@/components/ui/Field'

const initialState: AuthFormState = null

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signup, initialState)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-teal-700)] rounded-full mix-blend-multiply filter blur-3xl opacity-10 translate-x-10 -translate-y-10" />

          <div className="text-center mb-8 relative z-10">
            <Badge variant="highlight" className="mb-4">JOIN THE MOVEMENT</Badge>
            <h2 className="text-3xl font-bold font-heading text-gray-900">Create an Account</h2>
            <p className="text-gray-600 mt-2">Start your journey as a global Kiswahili tutor today.</p>
          </div>

          {state?.error ? (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 relative z-10"
            >
              {state.error}
            </div>
          ) : null}

          <form action={formAction} className="space-y-6 relative z-10">
            <Input id="email" name="email" type="email" label="Email Address" autoComplete="email" required />
            <Input
              id="password"
              name="password"
              type="password"
              label="Password"
              autoComplete="new-password"
              required
              hint="At least 6 characters."
            />

            <div className="pt-4">
              <Button type="submit" loading={pending} className="w-full text-lg py-4">
                Create Account
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600 relative z-10">
            Already have an account?{' '}
            <Link href="/login" className="text-[var(--color-teal-700)] font-bold hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
