'use client'

import { useActionState, useState } from 'react'
import { requestReturn } from '@/app/actions/order'
import { formatDate } from '@/lib/utils'
import type { ReturnRequest } from '@/lib/types'

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  REQUESTED: { label: 'Pedido em análise', color: 'bg-yellow-100 text-yellow-800' },
  APPROVED: { label: 'Devolução aprovada', color: 'bg-green-100 text-green-800' },
  REJECTED: { label: 'Devolução rejeitada', color: 'bg-red-100 text-red-800' },
}

export default function ReturnRequestSection({ orderId, initialRequest }: { orderId: string; initialRequest: ReturnRequest | null }) {
  const [request, setRequest] = useState(initialRequest)
  const [showForm, setShowForm] = useState(false)

  async function action(_prev: { error?: string } | null, formData: FormData) {
    const reason = (formData.get('reason') as string)?.trim()
    if (!reason) return { error: 'Indica o motivo da devolução' }
    const result = await requestReturn(orderId, reason)
    if (result.error) return { error: result.error }
    setRequest({ id: '', orderId, reason, status: 'REQUESTED', createdAt: new Date().toISOString(), resolvedAt: null })
    setShowForm(false)
    return null
  }

  const [state, formAction, pending] = useActionState(action, null)

  if (request) {
    const status = STATUS_LABEL[request.status] ?? { label: request.status, color: 'bg-gray-100 text-gray-600' }
    return (
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Pedido de devolução</h2>
        </div>
        <div className="px-6 py-5 space-y-2">
          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>{status.label}</span>
          <p className="text-sm text-gray-600">{request.reason}</p>
          {request.createdAt && <p className="text-xs text-gray-400">Pedido em {formatDate(request.createdAt)}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">Devoluções</h2>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="text-sm font-medium text-[var(--color-brand)] hover:underline">
            Pedir devolução
          </button>
        )}
      </div>
      {showForm && (
        <form action={formAction} className="px-6 py-5 space-y-3">
          {state?.error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{state.error}</p>
          )}
          <textarea
            name="reason"
            required
            rows={3}
            placeholder="Explica o motivo da devolução..."
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={pending}
              className="px-4 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-xl hover:bg-[var(--color-brand-dark)] disabled:opacity-60 transition-colors"
            >
              {pending ? 'A enviar…' : 'Enviar pedido'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
