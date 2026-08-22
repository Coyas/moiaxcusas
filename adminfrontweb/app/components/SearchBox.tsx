'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SearchBox({ basePath, defaultValue = '', placeholder = 'Pesquisar...' }: {
  basePath: string
  defaultValue?: string
  placeholder?: string
}) {
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = value.trim()
    router.push(q ? `${basePath}?q=${encodeURIComponent(q)}` : basePath)
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="search"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={placeholder}
        className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
      />
      <button
        type="submit"
        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        Pesquisar
      </button>
    </form>
  )
}
