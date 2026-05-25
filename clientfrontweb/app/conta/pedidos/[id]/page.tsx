import { notFound, redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { getOrder } from '@/lib/api'
import { formatPrice, formatDate, getStatusLabel } from '@/lib/utils'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PedidoDetailPage({ params }: Props) {
  const store = await cookies()
  if (!store.get('token')) redirect('/auth/entrar')

  const { id } = await params
  const order = await getOrder(id).catch(() => null)

  if (!order) notFound()

  const status = getStatusLabel(order.status)
  const payStatus = order.paymentStatus ? getStatusLabel(order.paymentStatus) : null

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/conta/pedidos" className="text-sm text-[var(--color-brand)] hover:underline">← Encomendas</Link>
      </div>

      <div className="bg-white rounded-2xl border border-[var(--color-border)] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[var(--color-border)]">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif text-2xl text-gray-900 mb-1">Encomenda</h1>
              <p className="text-sm text-gray-400">#{order.id.split('-')[0].toUpperCase()}</p>
              <p className="text-sm text-gray-500 mt-1">{formatDate(order.createdAt)}</p>
            </div>
            <div className="text-right">
              <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold ${status.color}`}>
                {status.label}
              </span>
              {payStatus && (
                <div className="mt-2">
                  <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold ${payStatus.color}`}>
                    Pagamento: {payStatus.label}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="p-6">
          <h2 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Itens</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div>
                  <Link href={`/produtos/${item.productId}`} className="font-medium text-gray-900 hover:text-[var(--color-brand)] transition-colors text-sm">
                    {item.productName}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {item.quantity} × {formatPrice(item.unitPrice)}
                  </p>
                </div>
                <span className="font-semibold text-gray-900 text-sm">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex justify-between items-center">
            <span className="font-bold text-gray-900">Total</span>
            <span className="font-bold text-xl text-gray-900">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
