import type { OrderStatusHistoryEntry } from '@/lib/types'
import { formatDate } from '@/lib/utils'

const STEPS = [
  { status: 'PENDING', label: 'Pendente' },
  { status: 'CONFIRMED', label: 'Confirmado' },
  { status: 'SHIPPED', label: 'Enviado' },
  { status: 'DELIVERED', label: 'Entregue' },
]

export default function OrderStatusTimeline({ history, currentStatus }: { history: OrderStatusHistoryEntry[]; currentStatus: string }) {
  const changedAtByStatus = new Map(history.map(h => [h.status, h.changedAt]))
  const cancelledAt = changedAtByStatus.get('CANCELLED')
  const refundedAt = changedAtByStatus.get('REFUNDED')

  if (cancelledAt) {
    return (
      <div className="flex items-center gap-3">
        <span className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-red-700">Encomenda cancelada</p>
          <p className="text-xs text-gray-400">{formatDate(cancelledAt)}</p>
        </div>
      </div>
    )
  }

  if (refundedAt) {
    return (
      <div className="flex items-center gap-3">
        <span className="w-3 h-3 rounded-full bg-gray-500 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-gray-700">Encomenda reembolsada</p>
          <p className="text-xs text-gray-400">{formatDate(refundedAt)}</p>
        </div>
      </div>
    )
  }

  const currentIndex = STEPS.findIndex(s => s.status === currentStatus)

  return (
    <ol className="relative">
      {STEPS.map((step, i) => {
        const changedAt = changedAtByStatus.get(step.status)
        const isDone = i <= currentIndex
        const isCurrent = i === currentIndex
        return (
          <li key={step.status} className="relative pb-6 last:pb-0 pl-8">
            {i < STEPS.length - 1 && (
              <span
                className={`absolute left-[7px] top-4 w-0.5 h-full ${isDone && i < currentIndex ? 'bg-[var(--color-brand)]' : 'bg-gray-200'}`}
              />
            )}
            <span
              className={`absolute left-0 top-0.5 w-4 h-4 rounded-full border-2 ${
                isDone
                  ? isCurrent
                    ? 'bg-[var(--color-brand)] border-[var(--color-brand)]'
                    : 'bg-[var(--color-brand)] border-[var(--color-brand)]'
                  : 'bg-white border-gray-300'
              }`}
            />
            <p className={`text-sm font-semibold ${isDone ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
            {changedAt && <p className="text-xs text-gray-400 mt-0.5">{formatDate(changedAt)}</p>}
          </li>
        )
      })}
    </ol>
  )
}
