import { redirect } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import { getMe } from '@/lib/api'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe()
  if (!me) redirect('/login')

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar email={me.email} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
