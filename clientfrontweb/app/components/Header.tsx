'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import CartIcon from './CartIcon'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'
import { getDictionary, type Locale } from '@/lib/i18n'
import type { Me } from '@/lib/api'

interface Props {
  user: Me | null
  locale: Locale
}

export default function Header({ user, locale }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const router = useRouter()
  const dict = getDictionary(locale)

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = search.trim()
    if (q) router.push(`/produtos?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="shrink-0">
            <span className="font-serif text-2xl text-[var(--color-brand)] tracking-tight">MoiaxCusas</span>
          </Link>

          {/* Search — hidden on mobile */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar produtos…"
                className="w-full pl-10 pr-4 py-2 text-sm bg-[var(--color-surface-2)] border border-transparent rounded-xl focus:outline-none focus:border-[var(--color-brand)] focus:bg-white transition-all"
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-6 shrink-0">
            <Link href="/produtos" className="text-sm font-medium text-gray-600 hover:text-[var(--color-brand)] transition-colors">
              {dict.nav.products}
            </Link>
            <LanguageToggle locale={locale} />
            <ThemeToggle />
            <CartIcon />
            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/conta" className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-[var(--color-brand)] transition-colors">
                  <span className="w-7 h-7 rounded-full bg-[var(--color-brand-light)] text-[var(--color-brand)] flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  {user.name.split(' ')[0]}
                </Link>
                <form action={logout}>
                  <button type="submit" className="bg-transparent cursor-pointer text-xs text-gray-400 hover:text-red-500 transition-colors">{dict.nav.logout}</button>
                </form>
              </div>
            ) : (
              <Link
                href="/auth/entrar"
                className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[var(--color-brand)] rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors"
              >
                {dict.nav.login}
              </Link>
            )}
          </nav>

          {/* Mobile: language + theme + cart + hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <LanguageToggle locale={locale} />
            <ThemeToggle />
            <CartIcon />
            <button
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              onClick={() => setMenuOpen(v => !v)}
              aria-label="Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pesquisar…"
                className="w-full pl-9 pr-4 py-2 text-sm bg-[var(--color-surface-2)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>
          <Link href="/produtos" className="block text-sm font-medium text-gray-700 py-1" onClick={() => setMenuOpen(false)}>{dict.nav.products}</Link>
          {user ? (
            <>
              <Link href="/conta" className="block text-sm font-medium text-gray-700 py-1" onClick={() => setMenuOpen(false)}>{dict.nav.account} — {user.name}</Link>
              <form action={logout}>
                <button type="submit" className="bg-transparent cursor-pointer text-sm text-red-500">{dict.nav.logout}</button>
              </form>
            </>
          ) : (
            <Link href="/auth/entrar" className="block text-sm font-semibold text-[var(--color-brand)]" onClick={() => setMenuOpen(false)}>{dict.nav.login}</Link>
          )}
        </div>
      )}
    </header>
  )
}
