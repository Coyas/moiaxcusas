'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/app/providers'
import { createOrder, validateCoupon } from '@/app/actions/order'
import { getAddresses, addAddress } from '@/app/actions/address'
import { formatPrice } from '@/lib/utils'
import type { Address } from '@/lib/types'

export default function CheckoutPage() {
  const { items, total, clear } = useCart()
  const router = useRouter()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState('CARD')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showAddAddress, setShowAddAddress] = useState(false)
  const [newAddress, setNewAddress] = useState({ street: '', city: '', country: 'Portugal', zipCode: '' })

  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState<{ code: string; discountAmount: number } | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponPending, setCouponPending] = useState(false)

  const finalTotal = coupon ? Math.max(0, total - coupon.discountAmount) : total

  async function handleApplyCoupon() {
    if (!couponInput.trim()) return
    setCouponPending(true)
    setCouponError(null)
    const result = await validateCoupon(couponInput.trim().toUpperCase(), total)
    setCouponPending(false)
    if (result.error || result.discountAmount == null) {
      setCouponError(result.error ?? 'Cupão inválido')
      setCoupon(null)
      return
    }
    setCoupon({ code: couponInput.trim().toUpperCase(), discountAmount: result.discountAmount })
  }

  function handleRemoveCoupon() {
    setCoupon(null)
    setCouponInput('')
    setCouponError(null)
  }

  useEffect(() => {
    async function loadAddresses() {
      try {
        const data = await getAddresses()
        setAddresses(data)
        const def = data.find((a: Address) => a.isDefault)
        if (def) setSelectedAddress(def.id)
        else if (data.length > 0) setSelectedAddress(data[0].id)
      } catch {}
    }
    loadAddresses()
  }, [])

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault()
    try {
      const result = await addAddress({
        ...newAddress,
        isDefault: addresses.length === 0,
      })

      if (result.ok && result.address) {
        setAddresses(prev => [...prev, result.address!])
        setSelectedAddress(result.address.id)
        setShowAddAddress(false)
        setNewAddress({ street: '', city: '', country: 'Portugal', zipCode: '' })
      } else if (result.error) {
        setError(result.error)
      }
    } catch {}
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedAddress) { setError('Seleciona uma morada de entrega'); return }
    if (items.length === 0) { setError('O carrinho está vazio'); return }

    setLoading(true)
    setError(null)

    const result = await createOrder({
      addressId: selectedAddress,
      items: items.map(i => ({ productId: i.productId, quantity: i.quantity, variantId: i.variantId })),
      paymentMethod,
      couponCode: coupon?.code,
    })

    setLoading(false)

    if (result.error) {
      setError(result.error)
    } else {
      clear()
      router.push(`/conta/pedidos/${result.orderId}`)
    }
  }

  if (items.length === 0 && !loading) {
    router.replace('/carrinho')
    return null
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl text-gray-900 mb-8">Finalizar encomenda</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Delivery Address */}
            <section className="bg-white rounded-2xl border border-[var(--color-border)] p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Morada de entrega</h2>

              {addresses.length > 0 && (
                <div className="space-y-3 mb-4">
                  {addresses.map(addr => (
                    <label key={addr.id} className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddress === addr.id}
                        onChange={() => setSelectedAddress(addr.id)}
                        className="mt-1"
                      />
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{addr.street}</p>
                        <p className="text-gray-500">{addr.zipCode} {addr.city}, {addr.country}</p>
                        {addr.isDefault && <span className="text-xs text-[var(--color-brand)] font-medium">Principal</span>}
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {!showAddAddress && (
                <button
                  type="button"
                  onClick={() => setShowAddAddress(true)}
                  className="text-sm text-[var(--color-brand)] font-medium hover:underline"
                >
                  + Adicionar morada
                </button>
              )}

              {showAddAddress && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Rua / Morada</label>
                    <input
                      type="text"
                      required
                      value={newAddress.street}
                      onChange={e => setNewAddress(p => ({ ...p, street: e.target.value }))}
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
                        value={newAddress.zipCode}
                        onChange={e => setNewAddress(p => ({ ...p, zipCode: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                        placeholder="1000-001"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Cidade</label>
                      <input
                        type="text"
                        required
                        value={newAddress.city}
                        onChange={e => setNewAddress(p => ({ ...p, city: e.target.value }))}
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
                      value={newAddress.country}
                      onChange={e => setNewAddress(p => ({ ...p, country: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleAddAddress}
                      className="px-4 py-2 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors"
                    >
                      Guardar morada
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAddress(false)}
                      className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Payment */}
            <section className="bg-white rounded-2xl border border-[var(--color-border)] p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Método de pagamento</h2>
              <div className="space-y-3">
                {[
                  { value: 'CARD', label: 'Cartão de crédito/débito', icon: '💳' },
                  { value: 'TRANSFER', label: 'Transferência bancária', icon: '🏦' },
                  { value: 'MBWAY', label: 'MB Way', icon: '📱' },
                ].map(m => (
                  <label key={m.value} className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-[var(--color-border)] hover:border-[var(--color-brand)] transition-colors">
                    <input
                      type="radio"
                      name="payment"
                      value={m.value}
                      checked={paymentMethod === m.value}
                      onChange={() => setPaymentMethod(m.value)}
                    />
                    <span className="text-xl">{m.icon}</span>
                    <span className="text-sm font-medium text-gray-800">{m.label}</span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-[var(--color-border)] p-6 sticky top-24">
              <h2 className="font-semibold text-gray-900 mb-4">Resumo</h2>

              <div className="space-y-2 text-sm mb-4">
                {items.map(item => (
                  <div key={`${item.productId}-${item.variantId ?? ''}`} className="flex justify-between text-gray-600">
                    <span className="truncate pr-2">{item.name}{item.variantName ? ` (${item.variantName})` : ''} × {item.quantity}</span>
                    <span className="font-medium flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="border-t border-[var(--color-border)] pt-4 mb-4">
                {coupon ? (
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-green-700 font-medium">Cupão {coupon.code} aplicado</span>
                    <button type="button" onClick={handleRemoveCoupon} className="text-gray-400 hover:text-red-500 text-xs">
                      Remover
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value)}
                      placeholder="Código de desconto"
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponPending || !couponInput.trim()}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-60 text-gray-700 text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                    >
                      {couponPending ? 'A validar…' : 'Aplicar'}
                    </button>
                  </div>
                )}
                {couponError && <p className="text-xs text-red-600 mt-1.5">{couponError}</p>}
              </div>

              <div className="border-t border-[var(--color-border)] pt-3 mb-6 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                {coupon && (
                  <div className="flex justify-between text-sm text-green-700">
                    <span>Desconto</span>
                    <span>-{formatPrice(coupon.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-900 pt-1">
                  <span>Total</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-6 bg-[var(--color-brand)] text-white font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'A processar…' : 'Confirmar encomenda'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
