'use client'

import { useCompare } from '@/app/providers'

export default function CompareToggle({ productId }: { productId: string }) {
  const { productIds, toggle, isFull } = useCompare()
  const checked = productIds.includes(productId)
  const disabled = !checked && isFull

  return (
    <button
      type="button"
      title={disabled ? 'Só podes comparar até 3 produtos' : 'Comparar'}
      onClick={e => {
        e.preventDefault()
        e.stopPropagation()
        if (!disabled) toggle(productId)
      }}
      disabled={disabled}
      className={`absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? 'bg-[var(--color-brand)] text-white' : 'bg-white/85 text-gray-600 hover:bg-white'
      }`}
    >
      <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${checked ? 'border-white' : 'border-gray-400'}`}>
        {checked && (
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </span>
      Comparar
    </button>
  )
}
