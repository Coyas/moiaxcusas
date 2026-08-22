'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { formatPrice, formatDate } from '../../../lib/utils'
import Badge from '../../components/Badge'
import { DeleteProductButton } from '../../components/DeleteButton'
import { toggleFeatured, bulkUpdateProducts } from '../../actions/product'
import type { Product, Category } from '../../../lib/types'

const STATUS_OPTIONS = ['ACTIVE', 'INACTIVE']

export default function ProductsTable({
  products,
  categories,
  pagination,
}: {
  products: Product[]
  categories: Category[]
  pagination?: React.ReactNode
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkStatus, setBulkStatus] = useState('')
  const [bulkCategory, setBulkCategory] = useState('')
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState<string | null>(null)

  const allSelected = products.length > 0 && selected.size === products.length

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(products.map(p => p.id)))
  }

  function toggleOne(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  function applyBulk() {
    if (!bulkStatus && !bulkCategory) return
    startTransition(async () => {
      const result = await bulkUpdateProducts(Array.from(selected), {
        status: bulkStatus || undefined,
        categoryId: bulkCategory || undefined,
      })
      setMessage(result.error ?? `${selected.size} produtos atualizados`)
      if (!result.error) {
        setSelected(new Set())
        setBulkStatus('')
        setBulkCategory('')
      }
      setTimeout(() => setMessage(null), 3000)
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {selected.size > 0 && (
        <div className="px-4 py-3 border-b border-gray-100 bg-indigo-50 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-indigo-700">{selected.size} selecionados</span>
          <select
            value={bulkStatus}
            onChange={e => setBulkStatus(e.target.value)}
            className="px-2 py-1.5 border border-gray-300 rounded-lg text-sm"
          >
            <option value="">Mudar estado…</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={bulkCategory}
            onChange={e => setBulkCategory(e.target.value)}
            className="px-2 py-1.5 border border-gray-300 rounded-lg text-sm"
          >
            <option value="">Mudar categoria…</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button
            onClick={applyBulk}
            disabled={pending || (!bulkStatus && !bulkCategory)}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {pending ? 'A aplicar…' : 'Aplicar'}
          </button>
          {message && <span className="text-sm text-gray-500">{message}</span>}
        </div>
      )}

      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            <th className="px-4 py-3 w-8">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} />
            </th>
            <th className="text-left px-4 py-3 font-medium text-gray-500">Nome</th>
            <th className="text-left px-4 py-3 font-medium text-gray-500">Categoria</th>
            <th className="text-right px-4 py-3 font-medium text-gray-500">Preço</th>
            <th className="text-right px-4 py-3 font-medium text-gray-500">Stock</th>
            <th className="text-left px-4 py-3 font-medium text-gray-500">Estado</th>
            <th className="text-center px-4 py-3 font-medium text-gray-500">Destaque</th>
            <th className="text-left px-4 py-3 font-medium text-gray-500">Criado em</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {products.map(product => (
            <tr key={product.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <input type="checkbox" checked={selected.has(product.id)} onChange={() => toggleOne(product.id)} />
              </td>
              <td className="px-4 py-3 font-medium text-gray-900">{product.name}</td>
              <td className="px-4 py-3 text-gray-500">{product.categoryName ?? '—'}</td>
              <td className="px-4 py-3 text-right font-medium text-gray-900">{formatPrice(product.price)}</td>
              <td className="px-4 py-3 text-right text-gray-700">{product.stock}</td>
              <td className="px-4 py-3"><Badge status={product.status} /></td>
              <td className="px-4 py-3 text-center">
                <button
                  onClick={() => startTransition(() => toggleFeatured(product.id, !product.featured))}
                  title={product.featured ? 'Remover destaque' : 'Marcar em destaque'}
                  className={`text-lg ${product.featured ? 'text-amber-400' : 'text-gray-300 hover:text-amber-400'}`}
                >
                  {product.featured ? '★' : '☆'}
                </button>
              </td>
              <td className="px-4 py-3 text-gray-400">{formatDate(product.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-3">
                  <Link
                    href={`/dashboard/produtos/${product.id}`}
                    className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                  >
                    Editar
                  </Link>
                  <DeleteProductButton id={product.id} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pagination}
    </div>
  )
}
