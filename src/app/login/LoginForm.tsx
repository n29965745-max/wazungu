'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { login, type AuthFormState } from './actions';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

const initialState: AuthFormState = null;

export default function LoginForm({ urlMessage }: { urlMessage?: string }) {
  const [state, formAction, pending] = useActionState(login, initialState);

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

      {state?.error ? (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      ) : null}

      <form action={formAction} className="space-y-5">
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
          autoComplete="current-password"
          required
        />
        <div className="pt-2">
          <Button type="submit" loading={pending} className="w-full text-lg py-4">
            Log in
          </Button>
        </div>
      </form>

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
  );
}
