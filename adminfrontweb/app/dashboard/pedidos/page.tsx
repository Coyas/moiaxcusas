import Link from 'next/link'
import { getAllOrders } from '../../../lib/api'
import { formatPrice, formatDate } from '../../../lib/utils'
import Badge from '../../components/Badge'
import Pagination from '../../components/Pagination'
import StatusFilter from '../../components/StatusFilter'

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>
}) {
  const { page: pageParam, status } = await searchParams
  const page = parseInt(pageParam ?? '0', 10)
  const data = await getAllOrders(page, 20, status)
  const baseHref = status ? `/dashboard/pedidos?status=${encodeURIComponent(status)}` : '/dashboard/pedidos'

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{data.totalElements} pedidos no total</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={status ? `/dashboard/pedidos/export?status=${encodeURIComponent(status)}` : '/dashboard/pedidos/export'}
            className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
          >
            Exportar CSV
          </a>
          <StatusFilter defaultValue={status ?? ''} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Itens</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Estado</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Pagamento</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500">Total</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500">Data</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.content.map(order => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{order.id.slice(0, 8).toUpperCase()}</td>
                <td className="px-4 py-3 text-gray-700">{order.items.length}</td>
                <td className="px-4 py-3"><Badge status={order.status} /></td>
                <td className="px-4 py-3">
                  {order.paymentStatus ? <Badge status={order.paymentStatus} /> : <span className="text-gray-400">—</span>}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatPrice(order.total)}</td>
                <td className="px-4 py-3 text-gray-400">{formatDate(order.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/dashboard/pedidos/${order.id}`} className="text-indigo-600 hover:text-indigo-700 font-medium">
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={data.totalPages} baseHref={baseHref} />
      </div>
    </div>
  )
}
