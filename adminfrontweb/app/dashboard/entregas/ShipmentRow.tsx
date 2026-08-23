'use client'

import Link from 'next/link'
import { updateShipmentStatus } from '../../actions/order'
import { getCarrierLabel } from '../../../lib/utils'
import Badge from '../../components/Badge'
import type { Order } from '../../../lib/types'

const NEXT_STATUSES: Record<string, { value: string; label: string }[]> = {
  DISPATCHED: [
    { value: 'IN_TRANSIT', label: 'Em trânsito' },
    { value: 'DELIVERED', label: 'Entregue' },
    { value: 'FAILED', label: 'Falhou' },
  ],
  IN_TRANSIT: [
    { value: 'DELIVERED', label: 'Entregue' },
    { value: 'FAILED', label: 'Falhou' },
  ],
  FAILED: [
    { value: 'IN_TRANSIT', label: 'Em trânsito' },
    { value: 'DELIVERED', label: 'Entregue' },
  ],
}

export default function ShipmentRow({ order }: { order: Order }) {
  const shipment = order.shipment
  if (!shipment) return null

  const nextOptions = NEXT_STATUSES[shipment.status] ?? []

  return (
    <li className="px-4 py-4">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div>
          <Link
            href={`/dashboard/pedidos/${order.id}`}
            className="font-mono text-sm font-semibold text-gray-900 hover:text-indigo-600"
          >
            #{order.id.slice(0, 8).toUpperCase()}
          </Link>
          <p className="text-xs text-gray-400 mt-0.5">
            {getCarrierLabel(shipment.carrier)}
            {shipment.trackingNumber && ` · ${shipment.trackingNumber}`}
          </p>
        </div>
        <Badge status={shipment.status} />
      </div>
      {nextOptions.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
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
    </li>
  )
}
