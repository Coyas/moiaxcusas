import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getOrders } from '@/lib/api'
import { formatPrice, formatDate, getStatusLabel } from '@/lib/utils'
import EmptyState from '../../components/EmptyState'

export default async function PedidosPage() {
  const store = await cookies()
  if (!store.get('token')) redirect('/auth/entrar')

  const ordersPage = await getOrders().catch(() => ({ content: [], totalPages: 0, totalElements: 0, number: 0, size: 10 }))

  if (ordersPage.content.length === 0) {
    return (
      <EmptyState
        title="Ainda não fizeste nenhum pedido"
        description="Explora os nossos produtos e faz a tua primeira encomenda."
        actionLabel="Ver produtos"
        actionHref="/produtos"
      />
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="font-serif text-3xl text-gray-900">As minhas encomendas</h1>
        <Link href="/conta" className="text-sm text-[var(--color-brand)] hover:underline">← Conta</Link>
      </div>

      <div className="space-y-4">
        {ordersPage.content.map(order => {
          const status = getStatusLabel(order.status)
          return (
            <Link
              key={order.id}
              href={`/conta/pedidos/${order.id}`}
              className="block bg-white rounded-2xl border border-[var(--color-border)] p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">#{order.id.split('-')[0].toUpperCase()}</p>
                  <p className="font-semibold text-gray-900">{order.items.length} {order.items.length === 1 ? 'item' : 'itens'}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${status.color} mb-2`}>
                    {status.label}
                  </span>
                  <p className="font-bold text-gray-900">{formatPrice(order.total)}</p>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
