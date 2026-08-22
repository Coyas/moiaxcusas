'use client'

import Link from 'next/link'
import { useCompare } from '@/app/providers'

export default function CompareBar() {
  const { productIds, clear } = useCompare()

  if (productIds.length === 0) return null

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-gray-900 text-white shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
        <span className="text-sm font-medium whitespace-nowrap">
          {productIds.length} produto{productIds.length > 1 ? 's' : ''} selecionado{productIds.length > 1 ? 's' : ''}
        </span>
        <div className="flex-1" />
        <button onClick={clear} className="text-sm text-gray-400 hover:text-white transition-colors">
          Limpar
        </button>
        {productIds.length >= 2 ? (
          <Link
            href={`/produtos/comparar?ids=${productIds.join(',')}`}
            className="px-4 py-2 bg-[var(--color-brand)] hover:bg-[var(--color-brand-dark)] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
          >
            Comparar
          </Link>
        ) : (
          <span className="text-sm text-gray-400 whitespace-nowrap">Escolhe mais 1 para comparar</span>
        )}
      </div>
    </div>
  )
}
