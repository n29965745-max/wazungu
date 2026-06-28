import Link from 'next/link';
import { redirect } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import StatusBadge from '@/components/ui/StatusBadge';

export const metadata = {
  title: 'Account activated | Cloud Workers',
};

export default function ActivatedPage() {
  // Once DB is wired, this page will read the tutor's activation_status and
  // redirect to /dashboard/profile if it's not 'active' yet. For now it's a
  // static page so we can iterate on the UI.
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-12 text-center relative overflow-hidden">
            {/* Soft confetti-like background blobs */}
            <div
              aria-hidden
              className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-green-200 mix-blend-multiply filter blur-2xl opacity-40"
            />
            <div
              aria-hidden
              className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-[var(--color-purple-200)] mix-blend-multiply filter blur-2xl opacity-40"
            />

            <div className="relative">
              <div className="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-fade-in-up">
                <svg
                  className="w-10 h-10 text-green-600"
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

              <h1 className="mt-6 text-3xl sm:text-4xl font-bold font-heading text-gray-900">
                🎉 Congratulations!
              </h1>
              <p className="mt-3 text-lg text-gray-600">
                Your tutor account has been successfully activated.
              </p>

              <div className="mt-4 flex justify-center">
                <StatusBadge status="active" />
              </div>

              <div className="mt-8 text-left bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">
                  You can now:
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    'Message students',
                    'Apply for teaching opportunities',
                    'Receive bookings',
                    'Access all tutor tools',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-green-100 text-green-700 flex items-center justify-center">
                        <svg
                          className="w-3 h-3"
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
                      </span>
                      <span className="text-gray-800">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center bg-[var(--color-purple-700)] text-white rounded-xl px-6 py-3 text-base font-semibold hover:bg-[var(--color-purple-800)] transition-colors shadow-sm"
                >
                  Go to Active Dashboard
                  <svg
                    className="ml-2 w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link>
                <Link
                  href={`/tutors/${'me'}`}
                  className="inline-flex items-center justify-center bg-white text-[var(--color-purple-700)] border-2 border-[var(--color-purple-700)] rounded-xl px-6 py-3 text-base font-semibold hover:bg-purple-50 transition-colors"
                >
                  View my public profile
                </Link>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-gray-500">
            We sent a confirmation email with next steps. If it didn&apos;t arrive
            in a few minutes, check your spam folder.
          </p>
        </div>
      </main>
    </div>
  );
}
