'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { login, signup, type AuthFormState } from './actions'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'

const initialState: AuthFormState = null

export default function LoginForm({ urlMessage }: { urlMessage?: string }) {
  const [loginState, loginAction, loginPending] = useActionState(login, initialState)
  const [signupState, signupAction, signupPending] = useActionState(signup, initialState)

  return (
    <>
      {urlMessage ? (
        <div
          role="status"
          className="mb-6 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-[var(--color-teal-800)]"
        >
          {urlMessage}
        </div>
      ) : null}
      {loginState?.error ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loginState.error}
        </div>
      ) : null}
      {signupState?.error ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {signupState.error}
        </div>
      ) : null}

      <form className="space-y-6">
        <Input id="email" name="email" type="email" label="Email Address" autoComplete="email" required />
        <Input id="password" name="password" type="password" label="Password" autoComplete="current-password" required />

        <div className="flex gap-4 pt-4">
          <Button formAction={loginAction} loading={loginPending} className="flex-1">Log in</Button>
          <Button formAction={signupAction} variant="outline" loading={signupPending} className="flex-1">Sign up</Button>
        </div>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        <Link href="/signup" className="text-[var(--color-teal-700)] font-bold hover:underline">
          Create a new account
        </Link>
      </div>
    </>
  )
}
