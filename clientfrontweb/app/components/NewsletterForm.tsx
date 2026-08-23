'use client'

import { useActionState } from 'react'
import { subscribeToNewsletter } from '@/app/actions/newsletter'
import type { getDictionary } from '@/lib/i18n'

export default function NewsletterForm({ dict }: { dict: ReturnType<typeof getDictionary>['newsletter'] }) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, null)

  if (state?.ok) {
    return <p className="text-sm font-medium text-emerald-600">{dict.success}</p>
  }

  return (
    <form action={action} className="w-full max-w-sm">
      <div className="flex gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder={dict.placeholder}
          className="min-w-0 flex-1 px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 px-4 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] disabled:opacity-60 transition-colors"
        >
          {pending ? dict.subscribing : dict.subscribe}
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-500 mt-1.5">{state.error}</p>}
    </form>
  )
}
