import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Card from '@/components/ui/Card'
import { createClient } from '@/utils/supabase/server'
import BookingForm from './BookingForm'

interface TutorRow {
  profile_id: string
  bio: string | null
  hourly_rate_ksh: number | null
  years_experience: number | null
  is_verified: boolean | null
  is_available: boolean | null
  profiles:
    | { first_name: string | null; last_name: string | null }
    | { first_name: string | null; last_name: string | null }[]
    | null
}

function displayName(
  profiles:
    | { first_name: string | null; last_name: string | null }
    | { first_name: string | null; last_name: string | null }[]
    | null,
): string {
  if (!profiles) return 'this tutor'
  const p = Array.isArray(profiles) ? profiles[0] : profiles
  if (!p) return 'this tutor'
  return [p.first_name, p.last_name].filter(Boolean).join(' ') || 'this tutor'
}

export default async function BookTutorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?message=Please%20sign%20in%20to%20book%20a%20lesson&redirect=/tutors/${id}/book`)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (profile?.role !== 'student') {
    redirect('/dashboard')
  }

  const { data: tutor, error } = await supabase
    .from('tutors')
    .select(
      'profile_id, bio, hourly_rate_ksh, years_experience, is_verified, is_available, profiles!inner (first_name, last_name)',
    )
    .eq('profile_id', id)
    .maybeSingle()

  if (error || !tutor) {
    notFound()
  }

  const tutorRow = tutor as unknown as TutorRow
  if (tutorRow.is_available === false) {
    redirect(`/tutors/${id}?message=Tutor%20not%20accepting%20bookings`)
  }

  const tutorName = displayName(tutorRow.profiles)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Link
            href={`/tutors/${tutorRow.profile_id}`}
            className="text-sm text-[var(--color-purple-700)] hover:underline"
          >
            ← Back to {tutorName}'s profile
          </Link>

          <Card className="mt-6 p-8 shadow-xl">
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900">
                Book a lesson with {tutorName}
              </h1>
              <p className="mt-2 text-gray-600">
                Propose a time and tell them what you'd like to work on. They'll confirm before
                you're charged.
              </p>
            </div>

            <BookingForm
              tutorId={tutorRow.profile_id}
              tutorName={tutorName}
              hourlyRate={tutorRow.hourly_rate_ksh}
            />
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
