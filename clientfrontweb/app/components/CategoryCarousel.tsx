'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Category } from '@/lib/types'

const CATEGORY_ICONS: Record<string, string> = {
  eletrónica: '💻', electronica: '💻', tecnologia: '💻',
  moda: '👗', roupa: '👗', vestuário: '👗',
  desporto: '⚽', fitness: '🏋️', exercício: '🏋️',
  casa: '🏠', decoração: '🛋️', móveis: '🛋️',
  livros: '📚', cultura: '📚',
  brinquedos: '🧸', jogos: '🎮',
  beleza: '✨', cosmética: '💄',
  alimentação: '🛒', comida: '🍽️',
}

function getCategoryIcon(name: string) {
  const key = name.toLowerCase()
  return Object.entries(CATEGORY_ICONS).find(([k]) => key.includes(k))?.[1] ?? '🏷️'
}

// 3 rows × 6 columns at desktop width — once a category list overflows one page,
// the grid becomes a carousel that pages vertically (arrows + dots) instead of
// the usual left/right pattern, since the page itself already scrolls vertically.
const PAGE_SIZE = 18

function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/produtos?categoria=${category.id}`}
      className="group flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-[var(--color-border)] hover:border-[var(--color-brand)] hover:shadow-md transition-all duration-200 text-center"
    >
      <span className="text-3xl">{getCategoryIcon(category.name)}</span>
      <span className="text-sm font-semibold text-gray-700 group-hover:text-[var(--color-brand)] transition-colors leading-tight">
        {category.name}
      </span>
    </Link>
  )
}

export default function CategoryCarousel({ categories }: { categories: Category[] }) {
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(categories.length / PAGE_SIZE)
  const isCarousel = totalPages > 1

  if (!isCarousel) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {categories.map(cat => <CategoryCard key={cat.id} category={cat} />)}
      </div>
    )
  }

  const visible = categories.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)
  // Pad the last page out to a full PAGE_SIZE with invisible placeholders so every page
  // renders the same number of grid rows — otherwise a shorter final page shrinks the
  // section and the content below jumps up when paging into it.
  const placeholderCount = PAGE_SIZE - visible.length
  const atStart = page === 0
  const atEnd = page === totalPages - 1

  return (
    <div className="flex items-stretch gap-3">
      <div className="flex-1 min-w-0 overflow-hidden">
        <div
          key={page}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 animate-carousel-page"
        >
          {visible.map(cat => <CategoryCard key={cat.id} category={cat} />)}
          {Array.from({ length: placeholderCount }, (_, i) => (
            <div key={`placeholder-${i}`} aria-hidden="true" className="invisible flex flex-col items-center gap-3 p-5 rounded-2xl border border-transparent">
              <span className="text-3xl">🏷️</span>
              <span className="text-sm font-semibold leading-tight">&nbsp;</span>
            </div>
          ))}
        </div>
      </div>

      {/* Vertical paging controls */}
      <div className="flex flex-col items-center justify-center gap-3 shrink-0 pl-1">
        <button
          type="button"
          onClick={() => setPage(p => Math.max(0, p - 1))}
          disabled={atStart}
          aria-label="Categorias anteriores"
          className="w-9 h-9 rounded-full border border-[var(--color-border)] flex items-center justify-center text-gray-500 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>

        <div className="flex flex-col gap-1.5">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPage(i)}
              aria-label={`Página ${i + 1} de categorias`}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === page ? 'bg-[var(--color-brand)]' : 'bg-gray-200 hover:bg-gray-300'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
          disabled={atEnd}
          aria-label="Mais categorias"
          className="w-9 h-9 rounded-full border border-[var(--color-border)] flex items-center justify-center text-gray-500 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
