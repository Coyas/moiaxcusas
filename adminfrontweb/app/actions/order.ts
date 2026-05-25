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
