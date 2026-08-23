'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { dispatchShipment } from '../../actions/order'
import { formatPrice, formatDate } from '../../../lib/utils'
import type { Order } from '../../../lib/types'

export default function DispatchRow({ order }: { order: Order }) {
  const [state, action, pending] = useActionState(dispatchShipment.bind(null, order.id), null)

  return (
    <li className="px-4 py-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <Link
            href={`/dashboard/pedidos/${order.id}`}
            className="font-mono text-sm font-semibold text-gray-900 hover:text-indigo-600"
          >
            #{order.id.slice(0, 8).toUpperCase()}
          </Link>
          <p className="text-xs text-gray-400 mt-0.5">
            {formatDate(order.createdAt)} · {order.items.length} item{order.items.length === 1 ? '' : 's'}
          </p>
        </div>
        <p className="font-semibold text-gray-900">{formatPrice(order.total)}</p>
      </div>

      {state?.error && <p className="text-xs text-red-500 mb-2">{state.error}</p>}

      <form action={action} className="flex flex-wrap gap-2">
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
          {pending ? 'A despachar...' : 'Despachar'}
        </button>
      </form>
    </li>
  )
}
