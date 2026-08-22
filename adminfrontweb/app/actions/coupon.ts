'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export async function createCoupon(_prev: { error?: string } | null, formData: FormData) {
  const token = await getToken()
  const maxUsesRaw = formData.get('maxUses') as string
  const expiresAtRaw = formData.get('expiresAt') as string

  const body = {
    code: (formData.get('code') as string)?.trim().toUpperCase(),
    discountType: formData.get('discountType'),
    discountValue: parseFloat(formData.get('discountValue') as string),
    maxUses: maxUsesRaw ? parseInt(maxUsesRaw, 10) : null,
    expiresAt: expiresAtRaw ? new Date(expiresAtRaw).toISOString() : null,
  }

  const res = await fetch(`${BASE}/api/admin/coupons`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao criar cupão' }
  }

  revalidatePath('/dashboard/cupoes')
  return { error: undefined }
}

export async function setCouponActive(id: string, active: boolean) {
  const token = await getToken()
  await fetch(`${BASE}/api/admin/coupons/${id}/active?active=${active}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/cupoes')
}

export async function deleteCoupon(id: string) {
  const token = await getToken()
  await fetch(`${BASE}/api/admin/coupons/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/cupoes')
}
