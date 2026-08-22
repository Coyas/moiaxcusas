'use client'

import { useRouter } from 'next/navigation'
import { useCompare } from '@/app/providers'

export default function RemoveFromCompareButton({ productId }: { productId: string }) {
  const { productIds, remove } = useCompare()
  const router = useRouter()

  function handleRemove() {
    const next = productIds.filter(id => id !== productId)
    remove(productId)
    router.push(next.length >= 2 ? `/produtos/comparar?ids=${next.join(',')}` : '/produtos')
  }

  return (
    <button onClick={handleRemove} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
      Remover da comparação
    </button>
  )
}
