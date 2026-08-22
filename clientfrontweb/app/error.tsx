'use client'

import { useEffect } from 'react'

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <p className="text-6xl font-serif font-bold text-red-500">Ops</p>
      <h1 className="mt-4 text-2xl font-semibold text-gray-900">Algo correu mal</h1>
      <p className="mt-2 text-gray-500">Ocorreu um erro inesperado. Podes tentar novamente.</p>
      <button
        onClick={() => unstable_retry()}
        className="inline-flex mt-8 px-5 py-2.5 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  )
}
