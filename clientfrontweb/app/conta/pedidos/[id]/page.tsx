import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getOrder, getReturnRequest } from '@/lib/api'
import { formatPrice, formatDate, getStatusLabel, getCarrierLabel } from '@/lib/utils'
import OrderStatusTimeline from '@/app/components/OrderStatusTimeline'
import ReturnRequestSection from './ReturnRequestSection'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PedidoDetailPage({ params }: Props) {
  const { id } = await params
  const [order, returnRequest] = await Promise.all([
    getOrder(id).catch(() => null),
    getReturnRequest(id),
  ])
  if (!order) notFound()

  const status = getStatusLabel(order.status)
  const payStatus = order.paymentStatus ? getStatusLabel(order.paymentStatus) : null

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between">
          <div>
            <Link href="/conta" className="text-sm text-[var(--color-brand)] hover:underline">← Encomendas</Link>
            <h1 className="font-semibold text-gray-900 text-lg mt-2">
              Encomenda <span className="font-mono text-base text-gray-500">#{order.id.split('-')[0].toUpperCase()}</span>
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">{formatDate(order.createdAt)}</p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
              {status.label}
            </span>
            {payStatus && (
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${payStatus.color}`}>
                Pagamento: {payStatus.label}
              </span>
            )}
            {order.status !== 'PENDING' && order.status !== 'CANCELLED' && (
              <a
                href={`/conta/pedidos/${order.id}/fatura`}
                className="text-sm font-medium text-[var(--color-brand)] hover:underline"
              >
                Descarregar fatura
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Status timeline */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Estado da encomenda</h2>
        </div>
        <div className="px-6 py-5">
          <OrderStatusTimeline history={order.statusHistory} currentStatus={order.status} />
        </div>
        {order.shipment && (
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 space-y-1">
            <p className="text-sm text-gray-600">
              <span className="font-medium text-gray-900">Transportadora:</span> {getCarrierLabel(order.shipment.carrier)}
            </p>
            {order.shipment.trackingNumber && (
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-900">Nº de rastreio:</span>{' '}
                {order.shipment.trackingUrl ? (
                  <a
                    href={order.shipment.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--color-brand)] hover:underline"
                  >
                    {order.shipment.trackingNumber}
                  </a>
                ) : (
                  order.shipment.trackingNumber
                )}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Items */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Itens</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {order.items.map((item, i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Link
                  href={`/produtos/${item.productId}`}
                  className="font-medium text-gray-900 hover:text-[var(--color-brand)] transition-colors text-sm truncate block"
                >
                  {item.productName}
                </Link>
                {item.variantName && <p className="text-xs text-gray-400 mt-0.5">{item.variantName}</p>}
                <p className="text-xs text-gray-500 mt-0.5">
                  {item.quantity} × {formatPrice(item.unitPrice)}
                </p>
              </div>
              <span className="font-semibold text-gray-900 text-sm shrink-0">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 space-y-1.5">
          {order.discountAmount > 0 && (
            <>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>Subtotal</span>
                <span>{formatPrice(order.total + order.discountAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-green-700">
                <span>Desconto {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between items-center pt-1">
            <span className="font-bold text-gray-900">Total</span>
            <span className="font-bold text-xl text-gray-900">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {(order.status === 'DELIVERED' || returnRequest) && (
        <ReturnRequestSection orderId={order.id} initialRequest={returnRequest} />
      )}
    </div>
  )
}
