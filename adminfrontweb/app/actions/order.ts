'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function updateOrderStatus(id: string, status: string) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''

  const res = await fetch(`${BASE}/api/orders/${id}/status?status=${encodeURIComponent(status)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) return
  revalidatePath(`/dashboard/pedidos/${id}`)
  revalidatePath('/dashboard/pedidos')
}

export async function updateOrderTracking(id: string, formData: FormData) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''
  const trackingNumber = (formData.get('trackingNumber') as string)?.trim()
  const carrier = (formData.get('carrier') as string)?.trim()
  if (!trackingNumber) return

  const params = new URLSearchParams({ trackingNumber })
  if (carrier) params.set('carrier', carrier)

  const res = await fetch(`${BASE}/api/orders/${id}/tracking?${params.toString()}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) return
  revalidatePath(`/dashboard/pedidos/${id}`)
}
