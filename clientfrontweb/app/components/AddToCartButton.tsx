'use client'

import { useState } from 'react'
import { useCart } from '@/app/providers'
import type { Product } from '@/lib/types'

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem, items, updateQty, removeItem } = useCart()
  const [added, setAdded] = useState(false)

  const cartItem = items.find(i => i.productId === product.id)
  const qty = cartItem?.quantity ?? 0

  function handleAdd() {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrls?.[0],
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  if (product.stock === 0) {
    return (
      <button disabled className="w-full py-3 px-6 rounded-xl bg-gray-100 text-gray-400 font-medium cursor-not-allowed">
        Esgotado
      </button>
    )
  }

  if (qty > 0) {
    return (
      <div className="flex items-center gap-3">
        <button
          onClick={() => updateQty(product.id, qty - 1)}
          className="w-10 h-10 rounded-full border border-[var(--color-brand)] text-[var(--color-brand)] font-bold text-lg hover:bg-indigo-50 transition-colors flex items-center justify-center"
        >
          −
        </button>
        <span className="w-8 text-center font-semibold text-gray-900">{qty}</span>
        <button
          onClick={() => updateQty(product.id, qty + 1)}
          className="w-10 h-10 rounded-full border border-[var(--color-brand)] text-[var(--color-brand)] font-bold text-lg hover:bg-indigo-50 transition-colors flex items-center justify-center"
        >
          +
        </button>
        <button
          onClick={() => removeItem(product.id)}
          className="ml-auto text-sm text-gray-400 hover:text-red-500 transition-colors"
        >
          Remover
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className="w-full py-3 px-6 rounded-xl bg-[var(--color-brand)] text-white font-semibold hover:bg-[var(--color-brand-dark)] active:scale-95 transition-all duration-150"
    >
      {added ? '✓ Adicionado' : 'Adicionar ao carrinho'}
    </button>
  )
}
