import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Sidebar from '../components/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies()
  const userInfoRaw = store.get('user-info')?.value
  let email = 'admin'

  if (userInfoRaw) {
    try { email = JSON.parse(userInfoRaw).email } catch { /* ignore */ }
  } else {
    redirect('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar email={email} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
