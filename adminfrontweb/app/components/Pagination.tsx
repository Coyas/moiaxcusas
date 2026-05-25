import Link from 'next/link'

interface Props {
  page: number
  totalPages: number
  baseHref: string
}

export default function Pagination({ page, totalPages, baseHref }: Props) {
  if (totalPages <= 1) return null
  const sep = baseHref.includes('?') ? '&' : '?'

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white">
      <p className="text-sm text-gray-500">
        Página {page + 1} de {totalPages}
      </p>
      <div className="flex gap-2">
        {page > 0 && (
          <Link
            href={`${baseHref}${sep}page=${page - 1}`}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Anterior
          </Link>
        )}
        {page + 1 < totalPages && (
          <Link
            href={`${baseHref}${sep}page=${page + 1}`}
            className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
          >
            Próxima
          </Link>
        )}
      </div>
    </div>
  )
}
