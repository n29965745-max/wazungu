import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Sidebar from '@/components/dashboard/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('first_name')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar firstName={profile?.first_name ?? null} />
      <main className="pt-14 lg:pt-0 lg:ml-[220px] min-h-screen">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 lg:px-10 py-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  )
}
