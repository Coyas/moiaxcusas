'use client'

import { useActionState } from 'react'
import { unsubscribeFromNewsletter } from '@/app/actions/newsletter'
import type { getDictionary } from '@/lib/i18n'

export default function UnsubscribeForm({ dict }: { dict: ReturnType<typeof getDictionary>['newsletter'] }) {
  const [state, action, pending] = useActionState(unsubscribeFromNewsletter, null)

  if (state?.ok) {
    return <p className="text-sm font-medium text-emerald-600">{dict.unsubscribeSuccess}</p>
  }

  return (
    <form action={action} className="flex flex-col gap-3 items-center">
      <input
        type="email"
        name="email"
        required
        placeholder={dict.placeholder}
        className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
      />
      <button
        type="submit"
        disabled={pending}
        className="px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-60 transition-colors"
      >
        {pending ? dict.unsubscribing : dict.unsubscribe}
      </button>
      {state?.error && <p className="text-xs text-red-500">{state.error}</p>}
    </form>
  )
}
