'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Props {
  defaultValue?: string
  placeholder?: string
  dark?: boolean
}

export default function SearchInput({ defaultValue = '', placeholder = 'Pesquisar produtos...', dark = false }: Props) {
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = value.trim()
    router.push(q ? `/produtos?q=${encodeURIComponent(q)}` : '/produtos')
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <div className="relative flex-1">
        <svg className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${dark ? 'text-white/40' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={placeholder}
          className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none transition-all ${
            dark
              ? 'bg-white/10 border border-white/20 text-white placeholder-white/40 focus:bg-white/15 focus:border-white/40'
              : 'border border-gray-300 focus:ring-2 focus:ring-[var(--color-brand)]'
          }`}
        />
      </div>
      <button
        type="submit"
        className={`px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${
          dark
            ? 'bg-white text-gray-900 hover:bg-gray-100'
            : 'bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]'
        }`}
      >
        Pesquisar
      </button>
    </form>
  )
}
