'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useTransition } from 'react'
import { removeFromWishlist } from '@/app/actions/wishlist'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/lib/types'

export default function WishlistGrid({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts)
  const [pending, startTransition] = useTransition()

  function handleRemove(productId: string) {
    setProducts(prev => prev.filter(p => p.id !== productId))
    startTransition(() => removeFromWishlist(productId))
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🤍</div>
        <p className="text-gray-500">Ainda não guardaste nenhum produto.</p>
        <Link href="/produtos" className="inline-block mt-4 text-[var(--color-brand)] hover:underline text-sm font-medium">
          Explorar produtos
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map(product => (
        <div key={product.id} className="bg-white rounded-2xl overflow-hidden border border-gray-200 relative group">
          <button
            onClick={() => handleRemove(product.id)}
            disabled={pending}
            title="Remover da lista de desejos"
            className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center text-gray-500 hover:text-red-500 transition-colors disabled:opacity-60"
          >
            ✕
          </button>
          <Link href={`/produtos/${product.id}`} className="block">
            <div className="relative aspect-square bg-gray-50">
              {product.imageUrls?.[0] ? (
                <Image src={product.imageUrls[0]} alt={product.name} fill className="object-cover" sizes="300px" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-200">
                  <svg className="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
              <span className="text-lg font-extrabold text-gray-900">{formatPrice(product.price)}</span>
            </div>
          </Link>
        </div>
      ))}
    </div>
  )
}
