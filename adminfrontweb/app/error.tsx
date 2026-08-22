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
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <p className="text-6xl font-bold text-red-500">Ops</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Algo correu mal</h1>
      <p className="mt-2 text-gray-500">Ocorreu um erro inesperado no painel.</p>
      <button
        onClick={() => unstable_retry()}
        className="inline-flex mt-8 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  )
}
