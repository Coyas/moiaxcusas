'use client'

import { useEffect, useState } from 'react'
import { getVariants, addVariant, deleteVariant, type VariantRecord } from '../actions/variant'

export default function VariantManager({ productId }: { productId: string }) {
  const [variants, setVariants] = useState<VariantRecord[]>([])
  const [name, setName] = useState('')
  const [priceOverride, setPriceOverride] = useState('')
  const [stock, setStock] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getVariants(productId).then(setVariants).catch(() => {})
  }, [productId])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const result = await addVariant(productId, {
      name,
      priceOverride: priceOverride ? parseFloat(priceOverride) : null,
      stock: parseInt(stock, 10) || 0,
    })
    setSaving(false)
    if (!result.ok) {
      setError(result.error ?? 'Erro ao criar variante')
      return
    }
    if (result.variant) setVariants(prev => [...prev, result.variant!])
    setName('')
    setPriceOverride('')
    setStock('')
  }

  async function handleDelete(variantId: string) {
    setVariants(prev => prev.filter(v => v.id !== variantId))
    await deleteVariant(productId, variantId)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mt-6">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Variantes (tamanho, cor, etc.)</h2>

      {variants.length === 0 ? (
        <p className="text-sm text-gray-400 mb-4">Sem variantes. O produto usa o preço e stock base.</p>
      ) : (
        <ul className="divide-y divide-gray-50 mb-4">
          {variants.map(v => (
            <li key={v.id} className="py-2.5 flex items-center justify-between gap-3">
              <div className="text-sm">
                <span className="font-medium text-gray-900">{v.name}</span>
                <span className="text-gray-400 ml-2">
                  {v.priceOverride != null ? `${v.priceOverride.toFixed(2)} €` : 'preço base'} · {v.stock} unidades
                </span>
              </div>
              <button
                onClick={() => handleDelete(v.id)}
                className="text-xs font-medium text-red-500 hover:text-red-700"
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex flex-wrap gap-3">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          required
          placeholder="ex: M / Azul"
          className="flex-1 min-w-[140px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          value={priceOverride}
          onChange={e => setPriceOverride(e.target.value)}
          type="number"
          step="0.01"
          min="0"
          placeholder="Preço (opcional)"
          className="w-36 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          value={stock}
          onChange={e => setStock(e.target.value)}
          type="number"
          min="0"
          required
          placeholder="Stock"
          className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {saving ? 'A adicionar...' : '+ Adicionar'}
        </button>
      </form>
    </div>
  )
}
