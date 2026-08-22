'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { setLocale } from '@/app/actions/locale'
import type { Locale } from '@/lib/i18n'

export default function LanguageToggle({ locale }: { locale: Locale }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const next: Locale = locale === 'pt' ? 'en' : 'pt'

  function handleClick() {
    startTransition(async () => {
      await setLocale(next)
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      title={locale === 'pt' ? 'Switch to English' : 'Mudar para português'}
      aria-label={locale === 'pt' ? 'Switch to English' : 'Mudar para português'}
      className="px-2 py-2 rounded-lg text-sm font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors disabled:opacity-60"
    >
      {locale === 'pt' ? 'EN' : 'PT'}
    </button>
  )
}
