import Link from 'next/link';

const BENEFITS = [
  'Contact students',
  'Receive lesson bookings',
  'Appear in tutor search results',
  'Access messaging features',
  'Apply to teaching opportunities',
];

export default function ActivationSection() {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 relative overflow-hidden">
      <div
        aria-hidden
        className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-amber-200 mix-blend-multiply filter blur-2xl opacity-30"
      />
      <div className="relative">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5 text-amber-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold font-heading text-gray-900">
              Activate Your Tutor Account
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              One-time activation fee unlocks everything you need to start
              teaching.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-baseline gap-2">
          <span className="text-4xl font-bold text-gray-900">KES 100</span>
          <span className="text-sm text-gray-500">one-time</span>
        </div>

        <ul className="mt-6 space-y-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-3">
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
              <span className="text-gray-800">{benefit}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Link
            href="/dashboard/activate"
            className="block w-full text-center bg-amber-500 text-white rounded-xl px-6 py-4 text-lg font-bold hover:bg-amber-600 transition-colors shadow-md"
          >
            Activate Account — KES 100
          </Link>
          <p className="mt-3 text-center text-xs text-gray-500">
            Pay securely with M-Pesa via Paynecta. STK push to your phone.
          </p>
        </div>
      </div>
    </div>
  );
}
