'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import {
  initiateActivation,
  checkActivationStatus,
  type ActivationState,
} from './actions';

type Status = 'idle' | 'sending' | 'waiting' | 'polling' | 'success' | 'failed';

interface ActivateFormProps {
  defaultPhone: string;
  isProfileComplete: boolean;
}

export default function ActivateForm({
  defaultPhone,
  isProfileComplete,
}: ActivateFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [phone, setPhone] = useState(defaultPhone);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  // Poll the activation status once we have a reference. Stop after success/fail
  // or after ~40 attempts (≈ 60s).
  useEffect(() => {
    if (status !== 'polling' || !reference) return;
    let cancelled = false;

    const tick = async () => {
      if (cancelled) return;
      const result = await checkActivationStatus(reference);
      if (cancelled) return;

      if (result.status === 'completed') {
        setStatus('success');
        setTimeout(() => router.push('/dashboard/activated'), 1200);
        return;
      }
      if (result.status === 'failed') {
        setStatus('failed');
        setError(result.reason ?? 'Payment failed. Please try again.');
        return;
      }
      setPollCount((n) => n + 1);
      if (pollCount >= 40) {
        setStatus('failed');
        setError(
          'Payment timed out. If you completed the M-Pesa prompt, your account will activate shortly. Otherwise, try again.'
        );
        return;
      }
      setTimeout(tick, 2000);
    };

    tick();
    return () => {
      cancelled = true;
    };
  }, [status, reference, pollCount, router]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result: ActivationState = await initiateActivation(phone);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.reference) {
        setReference(result.reference);
        setStatus('waiting');
        // Give the user 5 seconds to read the prompt before we start polling.
        setTimeout(() => setStatus('polling'), 5000);
      }
    });
  }

  if (!isProfileComplete) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Your profile must be 100% complete before you can activate. Continue
        editing your profile first.
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-3">
          <svg
            className="w-6 h-6 text-green-700"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="font-semibold text-green-900">Payment successful!</p>
        <p className="mt-1 text-sm text-green-800">Redirecting…</p>
      </div>
    );
  }

  const isBusy =
    status === 'sending' || status === 'waiting' || status === 'polling' || pending;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        id="mpesa-phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        label="M-Pesa phone number"
        placeholder="0712345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        disabled={isBusy}
        required
      />

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      {(status === 'waiting' || status === 'polling') ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
          <svg
            className="animate-spin w-5 h-5 mt-0.5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
          <div>
            <p className="font-medium">Waiting for payment…</p>
            <p className="mt-1 text-amber-800">
              Check your phone for the M-Pesa prompt and enter your PIN.
            </p>
          </div>
        </div>
      ) : null}

      <Button
        type="submit"
        loading={isBusy}
        size="lg"
        className="w-full"
      >
        {status === 'idle' || status === 'failed'
          ? 'Pay KES 100 with M-Pesa'
          : 'Awaiting confirmation…'}
      </Button>
    </form>
  );
}
