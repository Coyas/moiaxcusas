'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const SORT_OPTIONS = [
  { value: '', label: 'Mais recentes' },
  { value: 'price,asc', label: 'Preço: menor para maior' },
  { value: 'price,desc', label: 'Preço: maior para menor' },
  { value: 'name,asc', label: 'Nome A-Z' },
]

export default function SortDropdown({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString())
    if (e.target.value) params.set('sort', e.target.value)
    else params.delete('sort')
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <select
      defaultValue={defaultValue}
      onChange={handleChange}
      className="px-3 py-2.5 rounded-xl border border-[var(--color-border)] text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
    >
      {SORT_OPTIONS.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  )
}
