'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/app/providers'
import { formatPrice } from '@/lib/utils'
import EmptyState from '../components/EmptyState'

export default function CarrinhoPage() {
  const { items, updateQty, removeItem, total } = useCart()

  if (items.length === 0) {
    return (
      <EmptyState
        title="O teu carrinho está vazio"
        description="Adiciona alguns produtos para continuar a compra."
        actionLabel="Ver produtos"
        actionHref="/produtos"
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl text-gray-900 mb-8">O teu carrinho</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={`${item.productId}-${item.variantId ?? ''}`} className="bg-white rounded-2xl border border-[var(--color-border)] p-4 flex gap-4">
              <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-50">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-200">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/produtos/${item.productId}`} className="font-semibold text-gray-900 hover:text-[var(--color-brand)] transition-colors line-clamp-2 text-sm">
                  {item.name}
                </Link>
                {item.variantName && <p className="text-xs text-gray-400 mt-0.5">{item.variantName}</p>}
                <p className="text-[var(--color-brand)] font-bold mt-1">{formatPrice(item.price)}</p>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => updateQty(item.productId, item.quantity - 1, item.variantId)}
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] transition-colors text-lg font-medium"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.productId, item.quantity + 1, item.variantId)}
                    className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] transition-colors text-lg font-medium"
                  >
                    +
                  </button>
                  <button
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="ml-auto text-xs text-gray-400 hover:text-red-500 transition-colors"
                  >
                    Remover
                  </button>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <p className="font-bold text-gray-900 text-sm">{formatPrice(item.price * item.quantity)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Resumo da encomenda</h2>

            <div className="space-y-3 text-sm mb-6">
              {items.map(item => (
                <div key={`${item.productId}-${item.variantId ?? ''}`} className="flex justify-between text-gray-600">
                  <span className="truncate pr-2">{item.name}{item.variantName ? ` (${item.variantName})` : ''} × {item.quantity}</span>
                  <span className="font-medium flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-[var(--color-border)] pt-3 flex justify-between font-bold text-gray-900">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="block w-full text-center py-3 px-6 bg-[var(--color-brand)] text-white font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors"
            >
              Proceder ao checkout →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
