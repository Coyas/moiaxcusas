import { redirect } from 'next/navigation'
import Sidebar from '../components/Sidebar'
import { getMe } from '@/lib/api'
import AutoRefresh from '@/app/components/AutoRefresh'

// TODO: mudar para 30000 (ou 15000) antes de produção
const REFRESH_MS = 5000

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe()
  if (!me) redirect('/login')

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <AutoRefresh intervalMs={REFRESH_MS} />
      <Sidebar email={me.email} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
