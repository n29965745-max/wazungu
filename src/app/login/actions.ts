'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export type AuthFormState = {
  error?: string
  otpSent?: true
  email?: string
} | null

/**
 * Normalise a Kenyan mobile number into 2547XXXXXXXX format that Paynecta
 * and other M-Pesa integrations expect. Accepts:
 *   - 0712345678
 *   - +254712345678
 *   - 254712345678
 */
function normalizeKenyanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return null;
}

export async function login(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const supabase = await createClient()

  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const password = (formData.get('password') as string | null) ?? ''

  if (!email || !password) {
    return { error: 'Please enter both email and password.' }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    // Avoid leaking internal Supabase error codes for invalid credentials — the
    // generic message is friendlier and just as accurate.
    return {
      error:
        error.message.toLowerCase().includes('invalid')
          ? 'Email or password is incorrect.'
          : error.message,
    }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const supabase = await createClient()

  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const password = (formData.get('password') as string | null) ?? ''
  const confirmPassword =
    (formData.get('confirm_password') as string | null) ?? ''
  const fullName = (formData.get('full_name') as string | null)?.trim() ?? ''
  const phoneRaw = (formData.get('phone') as string | null)?.trim() ?? ''
  const phone = normalizeKenyanPhone(phoneRaw)

  if (!email || !password) {
    return { error: 'Please enter both email and password.' }
  }
  if (!fullName) {
    return { error: 'Please enter your full name.' }
  }
  if (!phone) {
    return {
      error:
        'Please enter a valid Kenyan phone number (e.g. 0712345678 or 254712345678).',
    }
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' }
  }
  if (password !== confirmPassword) {
    return { error: 'Passwords do not match.' }
  }

  // Split full name into first / last for the profiles row.
  const nameParts = fullName.split(/\s+/);
  const firstName = nameParts[0] ?? fullName;
  const lastName = nameParts.slice(1).join(' ');

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        first_name: firstName,
        last_name: lastName,
        phone,
      },
    },
  })
  if (error) {
    return { error: error.message }
  }

  // When email confirmation is enabled in Supabase, signUp returns no session
  // and the user must confirm via email before they can sign in.
  if (!data.session) {
    revalidatePath('/', 'layout')
    redirect('/login?message=Check%20your%20email%20to%20confirm%20your%20account')
  }

  revalidatePath('/', 'layout')
  redirect('/onboarding')
}

/**
 * Send a one-time 6-digit code to the user's email.
 * With shouldCreateUser: true this works for both new signups and existing
 * users — the same action is used regardless of whether the email is on file.
 *
 * Captured full_name and phone flow into auth.users.raw_user_meta_data so
 * the post-signup trigger can populate the profiles row.
 */
export async function sendOtp(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const supabase = await createClient()
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const fullName = (formData.get('full_name') as string | null)?.trim() ?? ''
  const phoneRaw = (formData.get('phone') as string | null)?.trim() ?? ''
  const phone = normalizeKenyanPhone(phoneRaw)

  if (!email) {
    return { error: 'Please enter your email address.' }
  }
  if (!fullName) {
    return { error: 'Please enter your full name.' }
  }
  if (!phone) {
    return {
      error:
        'Please enter a valid Kenyan phone number (e.g. 0712345678 or 254712345678).',
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' }
  }

  const nameParts = fullName.split(/\s+/);
  const firstName = nameParts[0] ?? fullName;
  const lastName = nameParts.slice(1).join(' ');

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: {
        full_name: fullName,
        first_name: firstName,
        last_name: lastName,
        phone,
      },
    },
  })

  if (error) {
    return { error: error.message }
  }

  return { otpSent: true, email }
}

/**
 * Verify the 6-digit code the user received by email and start a session.
 */
export async function verifyOtp(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const supabase = await createClient()
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const code = (formData.get('code') as string | null)?.trim() ?? ''

  if (!email || !code) {
    return { error: 'Please enter both email and verification code.' }
  }
  if (!/^\d{6}$/.test(code)) {
    return { error: 'Verification codes are 6 digits.' }
  }

  const { error } = await supabase.auth.verifyOtp({
    email,
    token: code,
    type: 'email',
  })

  if (error) {
    const msg = error.message.toLowerCase()
    if (msg.includes('invalid') || msg.includes('expired') || msg.includes('token')) {
      return {
        error: 'That code is invalid or expired. Request a new code and try again.',
      }
    }
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/onboarding')
}
