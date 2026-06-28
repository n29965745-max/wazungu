import Navbar from '@/components/layout/Navbar'
import Badge from '@/components/ui/Badge'
import SignupForm from './SignupForm'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-purple-700)] rounded-full mix-blend-multiply filter blur-3xl opacity-10 translate-x-10 -translate-y-10" />

          <div className="text-center mb-8 relative z-10">
            <Badge variant="highlight" className="mb-4">
              JOIN THE MOVEMENT
            </Badge>
            <h2 className="text-3xl font-bold font-heading text-gray-900">
              Create an Account
            </h2>
            <p className="text-gray-600 mt-2">
              Start your journey as a global Kiswahili tutor today.
            </p>
          </div>

          <SignupForm />
        </div>
      </div>
    </div>
  )
}
