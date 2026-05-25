'use client'

import { deleteProduct } from '../actions/product'
import { deleteCategory } from '../actions/category'

export function DeleteProductButton({ id }: { id: string }) {
  return (
    <form action={deleteProduct.bind(null, id)}>
      <button
        type="submit"
        className="text-red-500 hover:text-red-700 font-medium text-sm"
        onClick={e => { if (!confirm('Desativar este produto?')) e.preventDefault() }}
      >
        Remover
      </button>
    </form>
  )
}

export function DeleteCategoryButton({ id }: { id: string }) {
  return (
    <form action={deleteCategory.bind(null, id)}>
      <button
        type="submit"
        className="text-xs text-red-500 hover:text-red-700 font-medium"
        onClick={e => { if (!confirm('Eliminar categoria?')) e.preventDefault() }}
      >
        Eliminar
      </button>
    </form>
  )
}
