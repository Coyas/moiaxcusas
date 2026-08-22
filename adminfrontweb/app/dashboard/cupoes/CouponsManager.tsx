'use client'

import { useActionState, useEffect, useState } from 'react'
import { createCoupon, setCouponActive, deleteCoupon } from '../../actions/coupon'
import { formatDate } from '../../../lib/utils'
import type { Coupon } from '../../../lib/types'

export default function CouponsManager({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const [state, action, pending] = useActionState(createCoupon, null)
  const [coupons, setCoupons] = useState(initialCoupons)

  useEffect(() => { setCoupons(initialCoupons) }, [initialCoupons])

  function handleToggle(id: string, active: boolean) {
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, active } : c))
    setCouponActive(id, active)
  }

  function handleDelete(id: string) {
    setCoupons(prev => prev.filter(c => c.id !== id))
    deleteCoupon(id)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">Todos os cupões</h2>
        </div>
        {coupons.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-400 text-sm">Sem cupões</div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {coupons.map(c => (
              <li key={c.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-gray-900">{c.code}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {c.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `${c.discountValue} €`} de desconto
                    {c.maxUses != null && ` · ${c.usesCount}/${c.maxUses} usos`}
                    {c.maxUses == null && c.usesCount > 0 && ` · ${c.usesCount} usos`}
                    {c.expiresAt && ` · expira ${formatDate(c.expiresAt)}`}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => handleToggle(c.id, !c.active)}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {c.active ? 'Desativar' : 'Ativar'}
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-xs font-medium text-red-500 hover:text-red-700"
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Novo cupão</h2>

        {state?.error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {state.error}
          </div>
        )}

        <form action={action} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Código *</label>
            <input
              name="code"
              required
              placeholder="ex: VERAO10"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
              <select name="discountType" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="PERCENTAGE">Percentagem</option>
                <option value="FIXED">Valor fixo (€)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor *</label>
              <input
                name="discountValue"
                type="number"
                step="0.01"
                min="0"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Máx. usos</label>
              <input
                name="maxUses"
                type="number"
                min="1"
                placeholder="Ilimitado"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expira em</label>
              <input
                name="expiresAt"
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {pending ? 'A criar...' : 'Criar cupão'}
          </button>
        </form>
      </div>
    </div>
  )
}
