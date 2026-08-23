import Link from 'next/link'
import { getOrder } from '../../../../lib/api'
import { formatPrice, formatDate } from '../../../../lib/utils'
import Badge from '../../../components/Badge'
import { updateOrderStatus, updateOrderTracking } from '../../../actions/order'

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']

// Happy-path lifecycle: each step only unlocks once the previous one is active. REFUNDED sits
// outside this chain and stays available from any state; CANCELLED does too, except once the
// order has been DELIVERED — at that point REFUNDED is the correct way to reverse it (mirrors
// the backend rule in OrderService.assertValidTransition).
const FORWARD_FLOW = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED']

function statusButtonState(currentStatus: string, target: string): { disabled: boolean; reason?: string } {
  if (target === currentStatus) return { disabled: true }
  if (target === 'REFUNDED') return { disabled: false }
  if (target === 'CANCELLED') {
    if (currentStatus === 'DELIVERED') {
      return { disabled: true, reason: 'Uma encomenda entregue não pode ser cancelada — usa Reembolsado' }
    }
    return { disabled: false }
  }

  const currentIndex = FORWARD_FLOW.indexOf(currentStatus)
  const targetIndex = FORWARD_FLOW.indexOf(target)
  if (currentIndex === -1) {
    // current status is CANCELLED/REFUNDED — the forward flow is frozen from there
    return { disabled: true, reason: 'Encomenda cancelada ou reembolsada' }
  }
  if (targetIndex === currentIndex + 1) return { disabled: false }
  return {
    disabled: true,
    reason: targetIndex < currentIndex
      ? 'Não é possível recuar no estado da encomenda'
      : `Ativa primeiro o estado "${FORWARD_FLOW[currentIndex + 1]}"`,
  }
}

export default async function PedidoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const order = await getOrder(id)

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard/pedidos" className="text-gray-400 hover:text-gray-600 text-sm">
          ← Pedidos
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-2xl font-bold text-gray-900">
          Pedido #{id.slice(0, 8).toUpperCase()}
        </h1>
      </div>

      <div className="space-y-6">
        {/* Info card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400 mb-0.5">Estado</p>
              <Badge status={order.status} />
            </div>
            <div>
              <p className="text-gray-400 mb-0.5">Pagamento</p>
              {order.paymentStatus ? <Badge status={order.paymentStatus} /> : <span className="text-gray-400">—</span>}
            </div>
            <div>
              <p className="text-gray-400 mb-0.5">Total</p>
              <p className="font-bold text-gray-900 text-lg">{formatPrice(order.total)}</p>
            </div>
            <div>
              <p className="text-gray-400 mb-0.5">Data</p>
              <p className="text-gray-700">{formatDate(order.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-700">Itens do Pedido</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500">Produto</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-500">Qtd.</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-500">Preço Unit.</th>
                <th className="text-right px-4 py-2.5 font-medium text-gray-500">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {item.productName}
                    {item.variantName && <span className="block text-xs font-normal text-gray-400">{item.variantName}</span>}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">{item.quantity}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{formatPrice(item.unitPrice)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatPrice(item.unitPrice * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {order.status !== 'PENDING' && order.status !== 'CANCELLED' && (
          <a
            href={`/dashboard/pedidos/${id}/fatura`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Descarregar fatura
          </a>
        )}

        {/* Update status */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Atualizar Estado</h2>
          <div className="flex flex-wrap gap-2">
            {ORDER_STATUSES.map(s => {
              const { disabled, reason } = statusButtonState(order.status, s)
              const isCurrent = order.status === s
              return (
                <form key={s} action={updateOrderStatus.bind(null, id, s)}>
                  <button
                    type="submit"
                    disabled={disabled}
                    title={reason}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      isCurrent
                        ? 'bg-indigo-600 text-white border-indigo-600 cursor-default'
                        : disabled
                          ? 'bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {s}
                  </button>
                </form>
              )
            })}
          </div>
        </div>

        {/* Tracking */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Rastreamento de envio</h2>
          {order.trackingNumber && (
            <p className="text-sm text-gray-600 mb-4">
              Atual: <span className="font-medium text-gray-900">{order.trackingNumber}</span>
              {order.carrier && <span className="text-gray-400"> · {order.carrier}</span>}
            </p>
          )}
          <form action={updateOrderTracking.bind(null, id)} className="flex flex-wrap gap-3">
            <input
              name="trackingNumber"
              defaultValue={order.trackingNumber ?? ''}
              required
              placeholder="Número de rastreio"
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[180px]"
            />
            <input
              name="carrier"
              defaultValue={order.carrier ?? ''}
              placeholder="Transportadora (opcional)"
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[180px]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Guardar
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
