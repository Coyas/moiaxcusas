import Link from 'next/link'
import { getOrders } from '@/lib/api'
import { formatPrice, formatDate, getStatusLabel } from '@/lib/utils'

interface Props {
  searchParams: Promise<{ page?: string }>
}

export default async function ContaPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams
  const page = Math.max(0, parseInt(pageParam ?? '0', 10) || 0)

  const ordersPage = await getOrders(page).catch(() => ({
    content: [],
    totalPages: 0,
    totalElements: 0,
    number: 0,
    size: 10,
  }))

  const totalPages = ordersPage.totalPages ?? 1

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-gray-900 text-lg">As minhas encomendas</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {ordersPage.totalElements} {ordersPage.totalElements === 1 ? 'encomenda' : 'encomendas'} no total
          </p>
        </div>
      </div>

      {ordersPage.content.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7H4a1 1 0 00-1 1v11a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">Ainda não tens encomendas</p>
          <p className="text-sm text-gray-400 mt-1 mb-5">Explora os produtos e faz a tua primeira encomenda.</p>
          <Link
            href="/produtos"
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[var(--color-brand)] rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors"
          >
            Ver produtos
          </Link>
        </div>
      ) : (
        <>
          {/* Table — desktop */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wide text-xs">Referência</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wide text-xs">Data</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wide text-xs">Itens</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wide text-xs">Total</th>
                  <th className="px-6 py-3 font-medium text-gray-500 uppercase tracking-wide text-xs">Estado</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ordersPage.content.map(order => {
                  const status = getStatusLabel(order.status)
                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-gray-500 font-medium">
                        #{order.id.split('-')[0].toUpperCase()}
                      </td>
                      <td className="px-6 py-4 text-gray-700">{formatDate(order.createdAt)}</td>
                      <td className="px-6 py-4 text-gray-700">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-900">{formatPrice(order.total)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/conta/pedidos/${order.id}`}
                          className="text-sm text-[var(--color-brand)] hover:underline font-medium"
                        >
                          Ver →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Cards — mobile */}
          <div className="sm:hidden divide-y divide-gray-100">
            {ordersPage.content.map(order => {
              const status = getStatusLabel(order.status)
              return (
                <Link
                  key={order.id}
                  href={`/conta/pedidos/${order.id}`}
                  className="flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-mono text-xs text-gray-400 mb-0.5">#{order.id.split('-')[0].toUpperCase()}</p>
                    <p className="font-semibold text-gray-900 text-sm">{formatPrice(order.total)}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${status.color}`}>
                      {status.label}
                    </span>
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Página <span className="font-medium text-gray-900">{page + 1}</span> de{' '}
                <span className="font-medium text-gray-900">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                {page > 0 ? (
                  <Link
                    href={`/conta?page=${page - 1}`}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    ← Anterior
                  </Link>
                ) : (
                  <span className="px-3 py-1.5 text-sm font-medium text-gray-300 border border-gray-100 rounded-lg cursor-not-allowed">
                    ← Anterior
                  </span>
                )}
                {page + 1 < totalPages ? (
                  <Link
                    href={`/conta?page=${page + 1}`}
                    className="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Próxima →
                  </Link>
                ) : (
                  <span className="px-3 py-1.5 text-sm font-medium text-gray-300 border border-gray-100 rounded-lg cursor-not-allowed">
                    Próxima →
                  </span>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
