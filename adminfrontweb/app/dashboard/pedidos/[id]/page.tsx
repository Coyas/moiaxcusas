import Link from 'next/link'
import { getOrder } from '../../../../lib/api'
import { formatPrice, formatDate } from '../../../../lib/utils'
import Badge from '../../../components/Badge'
import { updateOrderStatus } from '../../../actions/order'

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']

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
                  <td className="px-4 py-3 font-medium text-gray-900">{item.productName}</td>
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
            {ORDER_STATUSES.map(s => (
              <form key={s} action={updateOrderStatus.bind(null, id, s)}>
                <button
                  type="submit"
                  disabled={order.status === s}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                    order.status === s
                      ? 'bg-indigo-600 text-white border-indigo-600 cursor-default'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              </form>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
