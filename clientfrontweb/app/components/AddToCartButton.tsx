'use client'

import { useState } from 'react'
import { useCart } from '@/app/providers'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/lib/types'

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem, items, updateQty, removeItem } = useCart()
  const [added, setAdded] = useState(false)
  const hasVariants = product.variants.length > 0
  const [selectedVariantId, setSelectedVariantId] = useState<string>(hasVariants ? product.variants[0].id : '')

  const selectedVariant = hasVariants ? product.variants.find(v => v.id === selectedVariantId) : undefined
  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock
  const effectivePrice = selectedVariant?.priceOverride ?? product.price

  const cartItem = items.find(i => i.productId === product.id && i.variantId === (selectedVariant?.id ?? undefined))
  const qty = cartItem?.quantity ?? 0

  function handleAdd() {
    addItem({
      productId: product.id,
      name: product.name,
      price: effectivePrice,
      quantity: 1,
      imageUrl: product.imageUrls?.[0],
      variantId: selectedVariant?.id,
      variantName: selectedVariant?.name,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const variantPicker = hasVariants && (
    <select
      value={selectedVariantId}
      onChange={e => setSelectedVariantId(e.target.value)}
      className="w-full px-3 py-2.5 rounded-xl border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
    >
      {product.variants.map(v => (
        <option key={v.id} value={v.id} disabled={v.stock === 0}>
          {v.name}{v.priceOverride != null ? ` — ${formatPrice(v.priceOverride)}` : ''}{v.stock === 0 ? ' (esgotado)' : ''}
        </option>
      ))}
    </select>
  )

  if (effectiveStock === 0) {
    return (
      <div className="space-y-3">
        {variantPicker}
        <button disabled className="w-full py-3 px-6 rounded-xl bg-gray-100 text-gray-400 font-medium cursor-not-allowed">
          Esgotado
        </button>
      </div>
    )
  }

  if (qty > 0) {
    return (
      <div className="space-y-3">
        {variantPicker}
        <div className="flex items-center gap-3">
          <button
            onClick={() => updateQty(product.id, qty - 1, selectedVariant?.id)}
            className="w-10 h-10 rounded-full border border-[var(--color-brand)] text-[var(--color-brand)] font-bold text-lg hover:bg-indigo-50 transition-colors flex items-center justify-center"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold text-gray-900">{qty}</span>
          <button
            onClick={() => updateQty(product.id, qty + 1, selectedVariant?.id)}
            className="w-10 h-10 rounded-full border border-[var(--color-brand)] text-[var(--color-brand)] font-bold text-lg hover:bg-indigo-50 transition-colors flex items-center justify-center"
          >
            +
          </button>
          <button
            onClick={() => removeItem(product.id, selectedVariant?.id)}
            className="ml-auto text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            Remover
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {variantPicker}
      <button
        onClick={handleAdd}
        className="w-full py-3 px-6 rounded-xl bg-[var(--color-brand)] text-white font-semibold hover:bg-[var(--color-brand-dark)] active:scale-95 transition-all duration-150"
      >
        {added ? '✓ Adicionado' : 'Adicionar ao carrinho'}
      </button>
    </div>
  )
}
