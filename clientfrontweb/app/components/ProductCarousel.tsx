'use client'

import { useState } from 'react'
import ProductCard from './ProductCard'
import type { Product } from '@/lib/types'

// 2 rows × 4 columns at desktop width — same vertical-paging pattern as CategoryCarousel.
const PAGE_SIZE = 8

function ProductPlaceholder() {
  return (
    <div aria-hidden="true" className="invisible">
      <div className="bg-white rounded-2xl overflow-hidden border border-transparent">
        <div className="aspect-square" />
        <div className="p-4">
          <p className="text-[10px] mb-1.5">&nbsp;</p>
          <h3 className="text-sm leading-snug mb-2">&nbsp;<br />&nbsp;</h3>
          <div className="mb-3">&nbsp;</div>
          <div className="text-lg">&nbsp;</div>
        </div>
      </div>
    </div>
  )
}

export default function ProductCarousel({ products }: { products: Product[] }) {
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(products.length / PAGE_SIZE)
  const isCarousel = totalPages > 1

  if (!isCarousel) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {products.map(product => <ProductCard key={product.id} product={product} />)}
      </div>
    )
  }

  const visible = products.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)
  const placeholderCount = PAGE_SIZE - visible.length
  const atStart = page === 0
  const atEnd = page === totalPages - 1

  return (
    <div className="flex items-stretch gap-3">
      <div className="flex-1 min-w-0 overflow-hidden">
        <div
          key={page}
          className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 animate-carousel-page"
        >
          {visible.map(product => <ProductCard key={product.id} product={product} />)}
          {Array.from({ length: placeholderCount }, (_, i) => <ProductPlaceholder key={`placeholder-${i}`} />)}
        </div>
      </div>

      {/* Vertical paging controls */}
      <div className="flex flex-col items-center justify-center gap-3 shrink-0 pl-1">
        <button
          type="button"
          onClick={() => setPage(p => Math.max(0, p - 1))}
          disabled={atStart}
          aria-label="Produtos anteriores"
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
              aria-label={`Página ${i + 1} de produtos`}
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
          aria-label="Mais produtos"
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
