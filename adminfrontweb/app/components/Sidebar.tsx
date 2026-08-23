'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '../actions/auth'

const links = [
  { href: '/dashboard',              label: 'Dashboard',    icon: '⬛' },
  { href: '/dashboard/analytics',    label: 'Analytics',    icon: '📈' },
  { href: '/dashboard/produtos',     label: 'Produtos',     icon: '📦' },
  { href: '/dashboard/categorias',   label: 'Categorias',   icon: '🏷️' },
  { href: '/dashboard/cupoes',       label: 'Cupões',       icon: '🎟️' },
  { href: '/dashboard/newsletter',   label: 'Newsletter',   icon: '📧' },
  { href: '/dashboard/pedidos',      label: 'Pedidos',      icon: '🛒' },
  { href: '/dashboard/entregas',     label: 'Entregas',     icon: '🚚' },
  { href: '/dashboard/devolucoes',   label: 'Devoluções',   icon: '↩️' },
  { href: '/dashboard/reviews',      label: 'Avaliações',   icon: '⭐' },
  { href: '/dashboard/utilizadores', label: 'Utilizadores', icon: '👥' },
]

export default function Sidebar({ email }: { email: string }) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-slate-900 text-slate-100 shrink-0">
      <div className="px-6 py-5 border-b border-slate-700">
        <span className="text-white font-bold text-lg tracking-tight">MoiaxCusas</span>
        <p className="text-slate-400 text-xs mt-0.5">Admin</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ href, label, icon }) => {
          const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span className="text-base">{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-slate-700">
        <div className="px-3 py-2 mb-1">
          <p className="text-slate-400 text-xs truncate">{email}</p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <span>↩</span> Sair
          </button>
        </form>
      </div>
    </aside>
  )
}
