import Link from 'next/link';

export const metadata = {
  title: 'Sign-in failed | Cloud Workers',
};

export default function AuthCodeErrorPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <svg
            className="w-6 h-6 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01M5.071 19h13.858c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold font-heading text-gray-900">
          Sign-in failed
        </h1>
        <p className="mt-2 text-gray-600">
          The sign-in link is invalid or has expired. Please try signing in
          again.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/login"
            className="inline-flex items-center justify-center bg-[var(--color-purple-700)] text-white rounded-lg px-4 py-2.5 text-sm font-semibold hover:bg-[var(--color-purple-800)] transition-colors"
          >
            Back to sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm text-[var(--color-purple-700)] hover:underline"
          >
            Create a new account
          </Link>
        </div>
      </div>
    </main>
  );
}
