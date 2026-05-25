import { redirect } from 'next/navigation'
import { getMe } from '@/lib/api'
import ContaSidebar from './ContaSidebar'

export default async function ContaLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe()
  if (!me) redirect('/auth/entrar')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <ContaSidebar me={me} />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
