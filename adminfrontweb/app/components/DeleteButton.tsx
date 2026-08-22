'use client'

import { useRouter } from 'next/navigation'
import { deleteProduct } from '../actions/product'
import ConfirmButton from './ConfirmButton'

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter()
  return (
    <ConfirmButton
      triggerLabel="Remover"
      triggerClassName="text-red-500 hover:text-red-700 font-medium text-sm"
      title="Desativar produto"
      message="Tens a certeza que queres desativar este produto? Deixa de aparecer na loja, mas pode ser reativado mais tarde."
      confirmLabel="Desativar"
      pendingLabel="A desativar…"
      onConfirm={async () => {
        await deleteProduct(id)
        router.refresh()
      }}
    />
  )
}
