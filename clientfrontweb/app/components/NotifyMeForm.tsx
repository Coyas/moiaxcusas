'use client'

import { useActionState } from 'react'
import { notifyMe } from '@/app/actions/stock'
import type { getDictionary } from '@/lib/i18n'

export default function NotifyMeForm({ productId, dict }: { productId: string; dict: ReturnType<typeof getDictionary>['notifyMe'] }) {
  const [state, action, pending] = useActionState(notifyMe, null)

  if (state?.ok) {
    return <p className="text-sm font-medium text-emerald-600 mt-2">{dict.success}</p>
  }

  return (
    <form action={action} className="mt-3">
      <input type="hidden" name="productId" value={productId} />
      <p className="text-sm font-medium text-gray-700 mb-2">{dict.title}</p>
      <div className="flex gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder={dict.placeholder}
          className="min-w-0 flex-1 px-3 py-2 rounded-xl border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-60 transition-colors"
        >
          {pending ? dict.sending : dict.button}
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-500 mt-1.5">{state.error}</p>}
    </form>
  )
}
