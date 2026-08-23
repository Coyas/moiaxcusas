import { getAllOrders } from '../../../lib/api'
import DispatchRow from './DispatchRow'
import ShipmentRow from './ShipmentRow'

export default async function EntregasPage() {
  const [toDispatch, inProgress] = await Promise.all([
    getAllOrders(0, 50, 'CONFIRMED'),
    getAllOrders(0, 50, 'SHIPPED'),
  ])

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Entregas</h1>
        <p className="text-gray-500 text-sm mt-0.5">Fila de despacho e envios em curso</p>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Por despachar ({toDispatch.totalElements})</h2>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {toDispatch.content.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-400 text-sm">Sem encomendas à espera de despacho</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {toDispatch.content.map(order => <DispatchRow key={order.id} order={order} />)}
              </ul>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Envios em curso ({inProgress.totalElements})</h2>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {inProgress.content.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-400 text-sm">Sem envios em curso</div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {inProgress.content.map(order => <ShipmentRow key={order.id} order={order} />)}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
