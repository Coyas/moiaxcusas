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
  revalidatePath('/dashboard/entregas')
}

export async function dispatchShipment(id: string, _prev: { error?: string } | null, formData: FormData) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''
  const carrier = formData.get('carrier') as string
  const trackingNumber = (formData.get('trackingNumber') as string)?.trim() || null
  const trackingUrl = (formData.get('trackingUrl') as string)?.trim() || null

  const res = await fetch(`${BASE}/api/admin/orders/${id}/shipment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ carrier, trackingNumber, trackingUrl }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao despachar a encomenda' }
  }

  revalidatePath(`/dashboard/pedidos/${id}`)
  revalidatePath('/dashboard/pedidos')
  revalidatePath('/dashboard/entregas')
  return { error: undefined }
}

export async function updateShipmentStatus(shipmentId: string, orderId: string, status: string) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''

  const res = await fetch(`${BASE}/api/admin/shipments/${shipmentId}/status?status=${encodeURIComponent(status)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) return
  revalidatePath(`/dashboard/pedidos/${orderId}`)
  revalidatePath('/dashboard/pedidos')
  revalidatePath('/dashboard/entregas')
}

export async function updateShipmentTracking(shipmentId: string, orderId: string, formData: FormData) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''
  const trackingNumber = (formData.get('trackingNumber') as string)?.trim() || null
  const trackingUrl = (formData.get('trackingUrl') as string)?.trim() || null

  const res = await fetch(`${BASE}/api/admin/shipments/${shipmentId}/tracking`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ trackingNumber, trackingUrl }),
  })

  if (!res.ok) return
  revalidatePath(`/dashboard/pedidos/${orderId}`)
}
