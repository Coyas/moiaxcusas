'use client'

import { useActionState } from 'react'
import { sendCampaign } from '../../actions/newsletter'
import { formatDate } from '../../../lib/utils'
import type { NewsletterCampaign } from '../../../lib/types'

export default function NewsletterManager({ initialCampaigns }: { initialCampaigns: NewsletterCampaign[] }) {
  const [state, action, pending] = useActionState(sendCampaign, null)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">Campanhas enviadas</h2>
        </div>
        {initialCampaigns.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-400 text-sm">Ainda não foi enviada nenhuma campanha</div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {initialCampaigns.map(c => (
              <li key={c.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-sm text-gray-900 truncate">{c.subject}</span>
                  <span className="text-xs text-gray-400 shrink-0">{formatDate(c.sentAt)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{c.body}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-gray-400">{c.recipientCount} destinatário{c.recipientCount === 1 ? '' : 's'}</p>
                  {c.couponCode && (
                    <span className="text-xs font-mono font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      {c.couponCode}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Nova campanha</h2>

        {state?.error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {state.error}
          </div>
        )}

        <form action={action} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assunto *</label>
            <input
              name="subject"
              required
              placeholder="ex: Novidades desta semana"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem *</label>
            <textarea
              name="body"
              required
              rows={6}
              placeholder="Escreve o conteúdo da campanha..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cupão a anexar</label>
            <input
              name="couponCode"
              placeholder="ex: VERAO10 (opcional)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase"
            />
            <p className="text-xs text-gray-400 mt-1">Se preenchido, o código é validado e adicionado ao fim da mensagem.</p>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {pending ? 'A enviar...' : 'Enviar campanha'}
          </button>
        </form>
      </div>
    </div>
  )
}
