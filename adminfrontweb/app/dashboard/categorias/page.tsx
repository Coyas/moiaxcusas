'use client'

import { useActionState, useEffect, useState } from 'react'
import { createCategory, deleteCategory } from '../../actions/category'
import ConfirmButton from '../../components/ConfirmButton'

interface Category { id: string; name: string; slug: string; parentId: string | null; children: Category[] }

function flattenCategories(cats: Category[], prefix = ''): { id: string; label: string; parentId: string | null }[] {
  return cats.flatMap(c => [
    { id: c.id, label: prefix + c.name, parentId: c.parentId },
    ...flattenCategories(c.children, prefix + '  '),
  ])
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8090'

export default function CategoriasPage() {
  const [state, action, pending] = useActionState(createCategory, null)
  const [categories, setCategories] = useState<Category[]>([])
  const [flat, setFlat] = useState<{ id: string; label: string; parentId: string | null }[]>([])

  const loadCategories = () => {
    fetch(`${BASE}/api/categories`)
      .then(r => r.json())
      .then((cats: Category[]) => {
        setCategories(cats)
        setFlat(flattenCategories(cats))
      })
      .catch(() => {})
  }

  useEffect(() => { loadCategories() }, [])
  useEffect(() => { if (!pending && !state?.error) loadCategories() }, [pending, state])

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
        <p className="text-gray-500 text-sm mt-0.5">{flat.length} categorias no total</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-700">Todas as Categorias</h2>
          </div>
          {flat.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">Sem categorias</div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {flat.map(cat => (
                <li key={cat.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{cat.label}</span>
                    {cat.parentId && <span className="ml-2 text-xs text-gray-400">subcategoria</span>}
                  </div>
                  <ConfirmButton
                    triggerLabel="Eliminar"
                    triggerClassName="text-xs text-red-500 hover:text-red-700 font-medium"
                    title="Eliminar categoria"
                    message="Tens a certeza que queres eliminar esta categoria? Esta ação não pode ser revertida."
                    confirmLabel="Eliminar"
                    pendingLabel="A eliminar…"
                    onConfirm={async () => {
                      await deleteCategory(cat.id)
                      loadCategories()
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Create form */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Nova Categoria</h2>

          {state?.error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {state.error}
            </div>
          )}

          <form action={action} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
              <input name="name" required className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
              <input name="slug" required placeholder="ex: eletronica" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria Pai</label>
              <select name="parentId" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Nenhuma (raiz)</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {pending ? 'A criar...' : 'Criar Categoria'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
