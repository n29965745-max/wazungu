'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { login, signup, sendOtp, verifyOtp, type AuthFormState } from './actions'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'

const initialState: AuthFormState = null

type Mode = 'otp' | 'password'

export default function LoginForm({ urlMessage }: { urlMessage?: string }) {
  const [mode, setMode] = useState<Mode>('otp')
  const [otpEmail, setOtpEmail] = useState<string>('')

  const [loginState, loginAction, loginPending] = useActionState(login, initialState)
  const [signupState, signupAction, signupPending] = useActionState(signup, initialState)
  const [sendState, sendAction, sendPending] = useActionState(sendOtp, initialState)
  const [verifyState, verifyAction, verifyPending] = useActionState(verifyOtp, initialState)

  // After a successful sendOtp, the action returns { otpSent: true, email }.
  // Capture the email so the code-entry step can keep it as a hidden field.
  const lastSend = sendState && 'otpSent' in sendState && sendState.otpSent ? sendState : null
  if (lastSend && lastSend.email && lastSend.email !== otpEmail) {
    // setState during render is fine here because the conditional prevents
    // an infinite loop and React batches the update.
    setOtpEmail(lastSend.email)
  }

  const codeStage = Boolean(lastSend)

  const errorForMode = (() => {
    if (mode === 'otp') {
      return codeStage ? verifyState?.error : sendState?.error
    }
    return loginState?.error ?? signupState?.error
  })()

  return (
    <>
      {urlMessage ? (
        <div
          role="status"
          className="mb-6 rounded-lg border border-purple-200 bg-purple-50 px-4 py-3 text-sm text-[var(--color-purple-800)]"
        >
          {urlMessage}
        </div>
      ) : null}

      {errorForMode ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorForMode}
        </div>
      ) : null}

      {/* Mode tabs */}
      <div
        role="tablist"
        aria-label="Sign-in method"
        className="mb-6 flex gap-1 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'otp'}
          onClick={() => setMode('otp')}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            mode === 'otp'
              ? 'bg-white text-[var(--color-purple-700)] shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Email code
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'password'}
          onClick={() => setMode('password')}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            mode === 'password'
              ? 'bg-white text-[var(--color-purple-700)] shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Password
        </button>
      </div>

      {mode === 'otp' ? (
        codeStage ? (
          <form action={verifyAction} className="space-y-5">
            <p className="text-sm text-gray-600">
              We sent a 6-digit code to{' '}
              <span className="font-medium text-gray-900">{otpEmail}</span>.
              Enter it below to sign in or create your account.
            </p>
            <input type="hidden" name="email" value={otpEmail} />
            <Input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              label="Verification code"
              placeholder="123456"
              required
            />
            <Button type="submit" loading={verifyPending} className="w-full">
              Verify and continue
            </Button>
            <button
              type="button"
              onClick={() => setOtpEmail('')}
              className="block w-full text-center text-sm text-[var(--color-purple-700)] hover:underline"
            >
              Use a different email
            </button>
          </form>
        ) : (
          <form action={sendAction} className="space-y-5">
            <p className="text-sm text-gray-600">
              We&apos;ll email you a 6-digit code to sign in — no password needed.
            </p>
            <Input
              id="otp-email"
              name="email"
              type="email"
              label="Email address"
              autoComplete="email"
              placeholder="[email protected]"
              required
            />
            <Button type="submit" loading={sendPending} className="w-full">
              Send code
            </Button>
          </form>
        )
      ) : (
        <form className="space-y-5">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email Address"
            autoComplete="email"
            required
          />
          <Input
            id="password"
            name="password"
            type="password"
            label="Password"
            autoComplete="current-password"
            required
          />

          <div className="flex gap-3 pt-2">
            <Button formAction={loginAction} loading={loginPending} className="flex-1">
              Log in
            </Button>
            <Button
              formAction={signupAction}
              variant="outline"
              loading={signupPending}
              className="flex-1"
            >
              Sign up
            </Button>
          </div>
        </form>
      )}

      <div className="mt-6 text-center text-sm text-gray-600">
        New here?{' '}
        <Link
          href="/signup"
          className="text-[var(--color-purple-700)] font-bold hover:underline"
        >
          Create an account
        </Link>
      </div>
    </>
  )
}
