import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { createClient } from '@/utils/supabase/server'

interface TutorFullRow {
  profile_id: string
  bio: string | null
  hourly_rate_ksh: number | null
  years_experience: number | null
  is_verified: boolean | null
  is_available: boolean | null
  video_url: string | null
  profiles:
    | { first_name: string | null; last_name: string | null; avatar_url: string | null }
    | { first_name: string | null; last_name: string | null; avatar_url: string | null }[]
    | null
}

function displayName(
  profiles:
    | { first_name: string | null; last_name: string | null }
    | { first_name: string | null; last_name: string | null }[]
    | null,
): string {
  if (!profiles) return 'Cloud Workers Tutor'
  const p = Array.isArray(profiles) ? profiles[0] : profiles
  if (!p) return 'Cloud Workers Tutor'
  return [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Cloud Workers Tutor'
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

export default async function TutorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: tutor, error } = await supabase
    .from('tutors')
    .select(
      'profile_id, bio, hourly_rate_ksh, years_experience, is_verified, is_available, video_url, profiles!inner (first_name, last_name, avatar_url)',
    )
    .eq('profile_id', id)
    .maybeSingle()

  if (error || !tutor) {
    notFound()
  }

  const tutorRow = tutor as unknown as TutorFullRow

  // Check current user + role to decide whether to show the Book CTA.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let viewerRole: string | null = null
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    viewerRole = profile?.role ?? null
  }

  const name = displayName(tutorRow.profiles)
  const isAvailable = tutorRow.is_available ?? false

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link href="/tutors" className="text-sm text-[var(--color-purple-700)] hover:underline">
            ← Back to all tutors
          </Link>

          <Card className="mt-6 p-8 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[var(--color-purple-700)] to-[var(--color-purple-500)] text-white flex items-center justify-center font-bold text-3xl shrink-0">
                {initials(name)}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900">
                    {name}
                  </h1>
                  {tutorRow.is_verified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-green-50 text-[var(--color-green-700)] border border-green-200/50">
                      ✓ Verified
                    </span>
                  ) : null}
                  {!isAvailable ? (
                    <span className="inline-flex items-center text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                      Not accepting new students
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-gray-600">
                  {tutorRow.years_experience ?? 0}{' '}
                  {tutorRow.years_experience === 1 ? 'year' : 'years'} teaching Kiswahili
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-sm text-gray-500">Hourly rate</p>
                <p className="text-3xl font-bold text-[var(--color-purple-700)]">
                  KSh {tutorRow.hourly_rate_ksh?.toLocaleString() ?? '—'}
                </p>
              </div>
            </div>

            <section className="mt-10">
              <h2 className="text-lg font-bold font-heading text-gray-900">About</h2>
              <p className="mt-3 text-gray-700 whitespace-pre-wrap leading-relaxed">
                {tutorRow.bio || 'This tutor has not added a bio yet.'}
              </p>
            </section>

            <section className="mt-10 pt-8 border-t border-gray-100">
              <h2 className="text-lg font-bold font-heading text-gray-900">
                Book a lesson
              </h2>
              {isAvailable ? (
                viewerRole === 'student' ? (
                  <>
                    <p className="mt-2 text-gray-600">
                      Propose a time and tell the tutor what you'd like to focus on.
                    </p>
                    <div className="mt-4">
                      <Button href={`/tutors/${tutorRow.profile_id}/book`}>
                        Book a Session
                      </Button>
                    </div>
                  </>
                ) : viewerRole === 'tutor' ? (
                  <p className="mt-2 text-gray-600">
                    Only student accounts can book lessons.
                  </p>
                ) : (
                  <>
                    <p className="mt-2 text-gray-600">
                      Sign in with a student account to request a lesson.
                    </p>
                    <div className="mt-4 flex gap-3">
                      <Button href="/login">Log in</Button>
                      <Button variant="outline" href="/signup">Create account</Button>
                    </div>
                  </>
                )
              ) : (
                <p className="mt-2 text-gray-600">
                  This tutor is not accepting new bookings at the moment.
                </p>
              )}
            </section>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
