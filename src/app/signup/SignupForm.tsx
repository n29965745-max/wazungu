'use client';

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { signup, sendOtp, verifyOtp, type AuthFormState } from '../login/actions'
import Button from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'

const initialState: AuthFormState = null

type Mode = 'otp' | 'password'

export default function SignupForm() {
  const [mode, setMode] = useState<Mode>('otp')
  const [otpEmail, setOtpEmail] = useState<string>('')
  const [fullName, setFullName] = useState<string>('')
  const [phone, setPhone] = useState<string>('')

  const [signupState, signupAction, signupPending] = useActionState(signup, initialState)
  const [sendState, sendAction, sendPending] = useActionState(sendOtp, initialState)
  const [verifyState, verifyAction, verifyPending] = useActionState(verifyOtp, initialState)

  const lastSend =
    sendState && 'otpSent' in sendState && sendState.otpSent ? sendState : null
  if (lastSend && lastSend.email && lastSend.email !== otpEmail) {
    setOtpEmail(lastSend.email)
  }

  const codeStage = Boolean(lastSend)
  const errorForMode =
    mode === 'otp'
      ? codeStage
        ? verifyState?.error
        : sendState?.error
      : signupState?.error

  return (
    <>
      {errorForMode ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 relative z-10"
        >
          {errorForMode}
        </div>
      ) : null}

      <div
        role="tablist"
        aria-label="Sign-up method"
        className="mb-6 flex gap-1 rounded-xl bg-slate-100 p-1 relative z-10"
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
        <div key="otp">
        {codeStage ? (
          // ─── OTP Stage 2: enter code ────────────────────────────────
          <form action={verifyAction} className="space-y-5 relative z-10">
            <p className="text-sm text-gray-600">
              We sent a 6-digit code to{' '}
              <span className="font-medium text-gray-900">{otpEmail}</span>.
              Enter it below to create your account.
            </p>
            <input type="hidden" name="email" value={otpEmail} />
            <input type="hidden" name="full_name" value={fullName} />
            <input type="hidden" name="phone" value={phone} />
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
            <Button type="submit" loading={verifyPending} className="w-full text-lg py-4">
              Verify and create account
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
          // ─── OTP Stage 1: name + phone + email → send code ──────────
          <form action={sendAction} className="space-y-5 relative z-10">
            <p className="text-sm text-gray-600">
              We&apos;ll email you a 6-digit code to create your account — no
              password needed.
            </p>
            <Input
              id="signup-full-name-otp"
              name="full_name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              label="Full name"
              placeholder="Achieng Otieno"
              required
            />
            <Input
              id="signup-phone-otp"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              label="Phone number (M-Pesa)"
              placeholder="0712345678"
              hint="Used for M-Pesa payments. Format: 07XXXXXXXX or 2547XXXXXXXX."
              required
            />
            <Input
              id="otp-email"
              name="email"
              type="email"
              label="Email address"
              autoComplete="email"
              placeholder="[email protected]"
              required
            />
            <Button type="submit" loading={sendPending} className="w-full text-lg py-4">
              Send code
            </Button>
          </form>
        )}
        </div>
      ) : (
        // ─── Password tab: name + phone + email + password ──────────
        <div key="password">
        <form action={signupAction} className="space-y-5 relative z-10">
          <Input
            id="signup-full-name"
            name="full_name"
            type="text"
            autoComplete="name"
            defaultValue={fullName}
            label="Full name"
            placeholder="Achieng Otieno"
            required
          />
          <Input
            id="signup-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            defaultValue={phone}
            label="Phone number (M-Pesa)"
            placeholder="0712345678"
            hint="Used for M-Pesa payments. Format: 07XXXXXXXX or 2547XXXXXXXX."
            required
          />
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
            autoComplete="new-password"
            required
            hint="At least 6 characters."
          />
          <Input
            id="confirm-password"
            name="confirm_password"
            type="password"
            label="Confirm password"
            autoComplete="new-password"
            required
          />
          <div className="pt-2">
            <Button type="submit" loading={signupPending} className="w-full text-lg py-4">
              Create Account
            </Button>
          </div>
        </form>
        </div>
      )}

      <div className="mt-6 text-center text-sm text-gray-600 relative z-10">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-[var(--color-purple-700)] font-bold hover:underline"
        >
          Log in
        </Link>
      </div>
    </>
  )
}
