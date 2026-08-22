import Link from 'next/link'
import { getPendingReturns } from '../../../lib/api'
import { formatDate } from '../../../lib/utils'
import Pagination from '../../components/Pagination'
import { approveReturn, rejectReturn } from '../../actions/return'

export default async function DevolucoesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const data = await getPendingReturns(page, 20)

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pedidos de devolução</h1>
        <p className="text-gray-500 text-sm mt-0.5">{data.totalElements} pedidos à espera de resposta</p>
      </div>

      {data.content.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400 text-sm">
          Sem pedidos de devolução pendentes.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <ul className="divide-y divide-gray-50">
            {data.content.map(request => (
              <li key={request.id} className="px-4 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link
                    href={`/dashboard/pedidos/${request.orderId}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Encomenda #{request.orderId.slice(0, 8).toUpperCase()}
                  </Link>
                  <p className="text-sm text-gray-700 mt-1">{request.reason}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(request.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <form action={approveReturn.bind(null, request.id)}>
                    <button type="submit" className="text-sm font-medium text-green-600 hover:text-green-700">
                      Aprovar
                    </button>
                  </form>
                  <form action={rejectReturn.bind(null, request.id)}>
                    <button type="submit" className="text-sm font-medium text-red-500 hover:text-red-700">
                      Rejeitar
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.totalPages} baseHref="/dashboard/devolucoes" />
        </div>
      )}
    </div>
  )
}
