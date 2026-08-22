'use client'

import { useActionState, useEffect, useState } from 'react'
import Link from 'next/link'
import { updateProduct } from '../../../actions/product'
import ImageUpload from '../../../components/ImageUpload'
import VariantManager from '../../../components/VariantManager'

interface Category { id: string; name: string; slug: string; parentId: string | null; children: Category[] }
interface Product { id: string; name: string; description: string | null; price: number; stock: number; categoryId: string | null }

function flattenCategories(cats: Category[], prefix = ''): { id: string; label: string }[] {
  return cats.flatMap(c => [
    { id: c.id, label: prefix + c.name },
    ...flattenCategories(c.children, prefix + c.name + ' › '),
  ])
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8090'

export default function EditarProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const [state, action, pending] = useActionState(updateProduct, null)
  const [product, setProduct] = useState<Product | null>(null)
  const [categories, setCategories] = useState<{ id: string; label: string }[]>([])
  const [id, setId] = useState('')

  useEffect(() => {
    params.then(p => {
      setId(p.id)
      Promise.all([
        fetch(`${BASE}/api/products/${p.id}`).then(r => r.json()),
        fetch(`${BASE}/api/categories`).then(r => r.json()),
      ]).then(([prod, cats]: [Product, Category[]]) => {
        setProduct(prod)
        setCategories(flattenCategories(cats))
      }).catch(() => {})
    })
  }, [params])

  if (!product) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4 max-w-2xl">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded" />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/produtos" className="text-gray-400 hover:text-gray-600 text-sm">
          ← Produtos
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-2xl font-bold text-gray-900">Editar Produto</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        {state?.error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {state.error}
          </div>
        )}

        <form action={action} className="space-y-5">
          <input type="hidden" name="id" value={id} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
            <input name="name" required defaultValue={product.name} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
            <textarea name="description" rows={3} defaultValue={product.description ?? ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço (€) *</label>
              <input name="price" type="number" step="0.01" min="0.01" required defaultValue={product.price} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
              <input name="stock" type="number" min="0" required defaultValue={product.stock} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select name="categoryId" defaultValue={product.categoryId ?? ''} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Sem categoria</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={pending}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {pending ? 'A guardar...' : 'Guardar Alterações'}
            </button>
            <Link href="/dashboard/produtos" className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancelar
            </Link>
          </div>
        </form>
      </div>

      {id && <ImageUpload productId={id} />}
      {id && <VariantManager productId={id} />}
    </div>
  )
}
