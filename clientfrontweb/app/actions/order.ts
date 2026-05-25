'use server'

import { cookies } from 'next/headers'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

interface CreateOrderData {
  addressId: string
  items: { productId: string; quantity: number }[]
  paymentMethod: string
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
