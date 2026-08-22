'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

interface CreateOrderData {
  addressId: string
  items: { productId: string; quantity: number; variantId?: string }[]
  paymentMethod: string
  couponCode?: string
}

export async function validateCoupon(code: string, subtotal: number): Promise<{ error?: string; discountAmount?: number; newTotal?: number }> {
  const store = await cookies()
  const token = store.get('token')?.value
  if (!token) return { error: 'Não autenticado' }

  const res = await fetch(`${BASE}/api/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ code, subtotal }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { error: body.message ?? 'Cupão inválido' }
  }

  const data = await res.json()
  return { discountAmount: data.discountAmount, newTotal: data.newTotal }
}

export async function createOrder(data: CreateOrderData): Promise<{ error?: string; orderId?: string }> {
  const store = await cookies()
  const token = store.get('token')?.value

  if (!token) return { error: 'Não autenticado' }

  try {
    const res = await fetch(`${BASE}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      return { error: body.message ?? 'Erro ao criar encomenda' }
    }

    const order = await res.json()
    return { orderId: order.id }
  } catch {
    return { error: 'Erro de ligação ao servidor' }
  }
}

export async function requestReturn(orderId: string, reason: string): Promise<{ error?: string; ok?: boolean }> {
  const store = await cookies()
  const token = store.get('token')?.value
  if (!token) return { error: 'Não autenticado' }

  const res = await fetch(`${BASE}/api/orders/${orderId}/return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ reason }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { error: body.message ?? 'Erro ao pedir devolução' }
  }

  revalidatePath(`/conta/pedidos/${orderId}`)
  return { ok: true }
}
