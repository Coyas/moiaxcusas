'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export default function PriceFilter({ defaultMin = '', defaultMax = '' }: { defaultMin?: string; defaultMax?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [minPrice, setMinPrice] = useState(defaultMin)
  const [maxPrice, setMaxPrice] = useState(defaultMax)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams(searchParams.toString())
    if (minPrice) params.set('minPrice', minPrice); else params.delete('minPrice')
    if (maxPrice) params.set('maxPrice', maxPrice); else params.delete('maxPrice')
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t border-gray-100">
      <h3 className="font-semibold text-gray-900 mb-3 text-sm">Preço</h3>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          step="0.01"
          placeholder="Mín €"
          value={minPrice}
          onChange={e => setMinPrice(e.target.value)}
          className="w-full min-w-0 px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
        />
        <span className="text-gray-300">–</span>
        <input
          type="number"
          min={0}
          step="0.01"
          placeholder="Máx €"
          value={maxPrice}
          onChange={e => setMaxPrice(e.target.value)}
          className="w-full min-w-0 px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
        />
      </div>
      <button
        type="submit"
        className="w-full mt-3 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-medium hover:bg-gray-200 transition-colors"
      >
        Aplicar
      </button>
    </form>
  )
}
