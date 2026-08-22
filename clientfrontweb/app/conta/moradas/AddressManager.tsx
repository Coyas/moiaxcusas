'use client'

import { useState } from 'react'
import { addAddress, deleteAddress } from '@/app/actions/address'
import ConfirmButton from '@/app/components/ConfirmButton'
import type { Address } from '@/lib/types'

interface Props {
  initialAddresses: Address[]
}

export default function AddressManager({ initialAddresses }: Props) {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ street: '', city: '', country: 'Portugal', zipCode: '', isDefault: false })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const result = await addAddress({ ...form, isDefault: form.isDefault || addresses.length === 0 })
    setSaving(false)
    if (!result.ok) {
      setError(result.error ?? 'Erro ao guardar morada')
      return
    }
    if (result.address) setAddresses(prev => [...prev, result.address!])
    setShowForm(false)
    setForm({ street: '', city: '', country: 'Portugal', zipCode: '', isDefault: false })
  }

  async function handleDelete(id: string) {
    await deleteAddress(id)
    setAddresses(prev => prev.filter(a => a.id !== id))
  }

  return (
    <div className="space-y-4">
      {addresses.length === 0 && !showForm && (
        <p className="text-sm text-gray-500">Ainda não tens moradas guardadas.</p>
      )}

      {addresses.map(addr => (
        <div
          key={addr.id}
          className="bg-white rounded-2xl border border-[var(--color-border)] p-5 flex items-start justify-between gap-4"
        >
          <div className="text-sm">
            <p className="font-medium text-gray-900">{addr.street}</p>
            <p className="text-gray-500">{addr.zipCode} {addr.city}, {addr.country}</p>
            {addr.isDefault && (
              <span className="inline-block mt-1 text-xs font-medium text-[var(--color-brand)]">Principal</span>
            )}
          </div>
          <ConfirmButton
            triggerLabel="Remover"
            triggerClassName="text-sm text-red-500 hover:text-red-700 transition-colors flex-shrink-0"
            title="Remover morada"
            message="Tens a certeza que queres remover esta morada?"
            confirmLabel="Remover"
            pendingLabel="A remover…"
            onConfirm={() => handleDelete(addr.id)}
          />
        </div>
      ))}

      {showForm ? (
        <form onSubmit={handleAdd} className="bg-gray-50 rounded-2xl border border-[var(--color-border)] p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Nova morada</h2>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Rua / Morada</label>
            <input
              type="text"
              required
              value={form.street}
              onChange={e => setForm(p => ({ ...p, street: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
              placeholder="Rua Exemplo, 123"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Código postal</label>
              <input
                type="text"
                required
                value={form.zipCode}
                onChange={e => setForm(p => ({ ...p, zipCode: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                placeholder="1000-001"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Cidade</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                placeholder="Lisboa"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">País</label>
            <input
              type="text"
              required
              value={form.country}
              onChange={e => setForm(p => ({ ...p, country: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
            />
          </div>

          {addresses.length > 0 && (
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={e => setForm(p => ({ ...p, isDefault: e.target.checked }))}
              />
              Definir como morada principal
            </label>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] disabled:opacity-60 transition-colors"
            >
              {saving ? 'A guardar…' : 'Guardar'}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setError(null) }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-3 px-6 border-2 border-dashed border-[var(--color-border)] text-sm font-medium text-gray-500 rounded-2xl hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] transition-colors"
        >
          + Adicionar morada
        </button>
      )}
    </div>
  )
}
