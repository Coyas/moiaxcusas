'use client'

import Link from 'next/link'
import { useState } from 'react'
import { logout } from '@/app/actions/auth'
import CartIcon from './CartIcon'

interface Props {
  user: { email: string; role: string; userId: string } | null
}

export default function Header({ user }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[var(--color-border)] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif text-2xl text-[var(--color-brand)] tracking-tight">MoiaxCusas</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-medium text-gray-700 hover:text-[var(--color-brand)] transition-colors">
              Início
            </Link>
            <Link href="/produtos" className="text-sm font-medium text-gray-700 hover:text-[var(--color-brand)] transition-colors">
              Produtos
            </Link>
            <Link href="/produtos?categorias" className="text-sm font-medium text-gray-700 hover:text-[var(--color-brand)] transition-colors">
              Categorias
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <CartIcon />

            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link href="/conta" className="text-sm font-medium text-gray-700 hover:text-[var(--color-brand)] transition-colors">
                  {user.email}
                </Link>
                <form action={logout}>
                  <button
                    type="submit"
                    className="text-sm text-gray-500 hover:text-red-600 transition-colors"
                  >
                    Sair
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/auth/entrar"
                className="hidden md:inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[var(--color-brand)] rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors"
              >
                Entrar
              </Link>
            )}

            <button
              className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              onClick={() => setMenuOpen(v => !v)}
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-white px-4 py-4 space-y-3">
          <Link href="/" className="block text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Início</Link>
          <Link href="/produtos" className="block text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Produtos</Link>
          <Link href="/produtos" className="block text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Categorias</Link>
          {user ? (
            <>
              <Link href="/conta" className="block text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>{user.email}</Link>
              <form action={logout}>
                <button type="submit" className="text-sm text-red-600">Sair</button>
              </form>
            </>
          ) : (
            <Link href="/auth/entrar" className="block text-sm font-medium text-[var(--color-brand)]" onClick={() => setMenuOpen(false)}>Entrar</Link>
          )}
        </div>
      )}
    </header>
  )
}
