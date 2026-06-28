import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { createClient } from '@/utils/supabase/server'

interface TutorRow {
  profile_id: string
  bio: string | null
  hourly_rate_ksh: number | null
  years_experience: number | null
  is_verified: boolean | null
  profiles:
    | { first_name: string | null; last_name: string | null; avatar_url: string | null }
    | { first_name: string | null; last_name: string | null; avatar_url: string | null }[]
    | null
}

type SearchParams = Promise<{ q?: string }>

function displayName(
  profiles:
    | { first_name: string | null; last_name: string | null }
    | { first_name: string | null; last_name: string | null }[]
    | null,
): string {
  if (!profiles) return 'Cloud Workers Tutor'
  const p = Array.isArray(profiles) ? profiles[0] : profiles
  if (!p) return 'Cloud Workers Tutor'
  const first = (p.first_name ?? '').trim()
  const last = (p.last_name ?? '').trim()
  const full = [first, last].filter(Boolean).join(' ')
  return full || 'Cloud Workers Tutor'
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

export default async function TutorsPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient()
  const { q } = await searchParams
  const searchTerm = q?.trim() ?? ''

  let query = supabase
    .from('tutors')
    .select(
      'profile_id, bio, hourly_rate_ksh, years_experience, is_verified, profiles!inner (first_name, last_name, avatar_url)',
    )
    .eq('is_available', true)
    .order('is_verified', { ascending: false })
    .order('hourly_rate_ksh', { ascending: true })

  if (searchTerm) {
    // PostgREST filter on the joined table — case-insensitive search across
    // first and last names.
    query = query.or(
      `first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%`,
      { foreignTable: 'profiles' },
    )
  }

  const { data, error } = await query
  const tutors = (data ?? []) as unknown as TutorRow[]

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <header className="text-center max-w-3xl mx-auto mb-10">
            <p className="text-sm font-medium text-[var(--color-purple-700)] uppercase tracking-wide">
              Find a tutor
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold font-heading text-gray-900">
              Native Kiswahili tutors, ready to teach
            </h1>
            <p className="mt-3 text-gray-600">
              Browse vetted Kenyan tutors. Pick someone whose style matches your goals.
            </p>
          </header>

          <form action="/tutors" method="get" className="max-w-xl mx-auto mb-10">
            <label htmlFor="q" className="sr-only">Search tutors</label>
            <div className="flex gap-2">
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={searchTerm}
                placeholder="Search by tutor name…"
                className="flex-1 border border-gray-300 rounded-full shadow-sm py-2.5 px-5 sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-purple-500)] focus:border-[var(--color-purple-500)]"
              />
              <Button type="submit">Search</Button>
            </div>
          </form>

          {error ? (
            <div role="alert" className="max-w-xl mx-auto mb-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Could not load tutors: {error.message}
            </div>
          ) : null}

          {!error && tutors.length === 0 ? (
            <Card className="max-w-xl mx-auto p-10 text-center">
              <p className="text-gray-700">
                {searchTerm
                  ? `No tutors match "${searchTerm}".`
                  : 'No tutors are available right now — check back soon.'}
              </p>
              {searchTerm ? (
                <div className="mt-4">
                  <Button variant="outline" href="/tutors">Clear search</Button>
                </div>
              ) : null}
            </Card>
          ) : null}

          {tutors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tutors.map((tutor) => {
                const name = displayName(tutor.profiles)
                return (
                  <Card key={tutor.profile_id} hover className="p-6 flex flex-col">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--color-purple-700)] to-[var(--color-purple-500)] text-white flex items-center justify-center font-bold text-lg shrink-0">
                        {initials(name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 truncate">{name}</h3>
                        <p className="text-sm text-gray-500">
                          {tutor.years_experience ?? 0}{' '}
                          {tutor.years_experience === 1 ? 'year' : 'years'} experience
                          {tutor.is_verified ? ' · verified' : ''}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-gray-600 text-sm line-clamp-3 flex-1">
                      {tutor.bio || 'This tutor has not added a bio yet.'}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <p className="text-lg font-bold text-[var(--color-purple-700)]">
                        KSh {tutor.hourly_rate_ksh?.toLocaleString() ?? '—'}
                        <span className="text-xs font-normal text-gray-500"> / hr</span>
                      </p>
                      <Link
                        href={`/tutors/${tutor.profile_id}`}
                        className="text-sm font-semibold text-[var(--color-purple-700)] hover:underline"
                      >
                        View profile →
                      </Link>
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  )
}
