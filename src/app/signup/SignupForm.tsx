'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { signup, type AuthFormState } from '../login/actions';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const initialState: AuthFormState = null;

export default function SignupForm() {
  const [state, formAction, pending] = useActionState(signup, initialState);

  return (
    <>
      {state?.error ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 relative z-10"
        >
          {state.error}
        </div>
      ) : null}

      <form action={formAction} className="space-y-5 relative z-10">
        <Input
          id="signup-full-name"
          name="full_name"
          type="text"
          autoComplete="name"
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
          label="Phone number (M-Pesa)"
          placeholder="0712345678"
          hint="Used for M-Pesa payments. Format: 07XXXXXXXX or 2547XXXXXXXX."
          required
        />
        <Input
          id="email"
          name="email"
          type="email"
          label="Email address"
          autoComplete="email"
          placeholder="[email protected]"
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
          <Button type="submit" loading={pending} className="w-full text-lg py-4">
            Create Account
          </Button>
        </div>
      </form>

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
  );
}
