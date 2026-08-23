'use client'

import { useActionState } from 'react'
import { dispatchShipment, updateShipmentStatus, updateShipmentTracking } from '../../../actions/order'
import { getCarrierLabel } from '../../../../lib/utils'
import Badge from '../../../components/Badge'
import type { Order } from '../../../../lib/types'

const NEXT_STATUSES: Record<string, { value: string; label: string }[]> = {
  DISPATCHED: [
    { value: 'IN_TRANSIT', label: 'Marcar em trânsito' },
    { value: 'DELIVERED', label: 'Marcar entregue' },
    { value: 'FAILED', label: 'Marcar falhado' },
  ],
  IN_TRANSIT: [
    { value: 'DELIVERED', label: 'Marcar entregue' },
    { value: 'FAILED', label: 'Marcar falhado' },
  ],
  FAILED: [
    { value: 'IN_TRANSIT', label: 'Marcar em trânsito' },
    { value: 'DELIVERED', label: 'Marcar entregue' },
  ],
}

function DispatchForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState(dispatchShipment.bind(null, orderId), null)

  return (
    <div>
      <p className="text-sm text-gray-500 mb-3">Esta encomenda está pronta a ser despachada.</p>
      {state?.error && <p className="text-xs text-red-500 mb-2">{state.error}</p>}
      <form action={action} className="flex flex-wrap gap-3">
        <select
          name="carrier"
          required
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="MANUAL">Estafeta próprio</option>
          <option value="CTT">CTT</option>
          <option value="UBER_DIRECT">Uber Direct</option>
        </select>
        <input
          name="trackingNumber"
          placeholder="Nº de rastreio (opcional)"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[160px]"
        />
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {pending ? 'A despachar...' : 'Despachar encomenda'}
        </button>
      </form>
    </div>
  )
}

export default function OrderShipmentPanel({ order }: { order: Order }) {
  const shipment = order.shipment

  if (!shipment) {
    if (order.status === 'CONFIRMED') return <DispatchForm orderId={order.id} />
    return <p className="text-sm text-gray-400">Ainda não há envio para esta encomenda.</p>
  }

  const nextOptions = NEXT_STATUSES[shipment.status] ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Badge status={shipment.status} />
        <span className="text-sm text-gray-600">{getCarrierLabel(shipment.carrier)}</span>
      </div>

      {nextOptions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {nextOptions.map(opt => (
            <form key={opt.value} action={updateShipmentStatus.bind(null, shipment.id, order.id, opt.value)}>
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {opt.label}
              </button>
            </form>
          ))}
        </div>
      )}

      <form action={updateShipmentTracking.bind(null, shipment.id, order.id)} className="flex flex-wrap gap-3">
        <input
          name="trackingNumber"
          defaultValue={shipment.trackingNumber ?? ''}
          placeholder="Número de rastreio"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[160px]"
        />
        <input
          name="trackingUrl"
          defaultValue={shipment.trackingUrl ?? ''}
          placeholder="Link de rastreio (opcional)"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[200px]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
        >
          Guardar rastreio
        </button>
      </form>
    </div>
  )
}
