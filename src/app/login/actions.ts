'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export type AuthFormState = { error?: string } | null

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

  if (!email || !password) {
    return { error: 'Please enter both email and password.' }
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' }
  }

  const { data, error } = await supabase.auth.signUp({ email, password })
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
