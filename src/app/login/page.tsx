import Navbar from '@/components/layout/Navbar'
import LoginForm from './LoginForm'

type SearchParams = Promise<{ message?: string }>

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { message } = await searchParams
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold font-heading text-gray-900">Welcome Back</h2>
            <p className="text-gray-600 mt-2">Log in to your Karibu Mwalimu account</p>
          </div>
          <LoginForm urlMessage={message} />
        </div>
      </div>
    </div>
  )
}
