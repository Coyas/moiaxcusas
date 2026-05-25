import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { logout } from '@/app/actions/auth'

export default async function ContaPage() {
  const store = await cookies()
  const raw = store.get('user-info')?.value

  if (!raw) redirect('/auth/entrar')

  let user: { email: string; role: string; userId: string }
  try {
    user = JSON.parse(raw)
  } catch {
    redirect('/auth/entrar')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl text-gray-900 mb-8">A minha conta</h1>

      <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center text-2xl font-bold text-[var(--color-brand)]">
            {user.email.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{user.email}</p>
            <p className="text-sm text-gray-500 capitalize">{user.role.toLowerCase()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/conta/pedidos"
            className="flex items-center gap-3 p-4 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-brand)] hover:bg-indigo-50 transition-colors group"
          >
            <span className="text-2xl">📦</span>
            <div>
              <p className="font-medium text-gray-900 group-hover:text-[var(--color-brand)]">As minhas encomendas</p>
              <p className="text-xs text-gray-500">Ver histórico de pedidos</p>
            </div>
          </Link>

          <Link
            href="/produtos"
            className="flex items-center gap-3 p-4 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-brand)] hover:bg-indigo-50 transition-colors group"
          >
            <span className="text-2xl">🛍️</span>
            <div>
              <p className="font-medium text-gray-900 group-hover:text-[var(--color-brand)]">Explorar produtos</p>
              <p className="text-xs text-gray-500">Descobrir novidades</p>
            </div>
          </Link>
        </div>
      </div>

      <form action={logout}>
        <button
          type="submit"
          className="w-full py-3 px-6 border border-red-200 text-red-600 font-medium rounded-xl hover:bg-red-50 transition-colors"
        >
          Terminar sessão
        </button>
      </form>
    </div>
  )
}
