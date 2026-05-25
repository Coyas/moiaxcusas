'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import type { Address } from '@/lib/types'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

async function getMyUserId(token: string): Promise<string | null> {
  const res = await fetch(`${BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return null
  const data = await res.json()
  return data.userId ?? null
}

export async function getAddresses(): Promise<Address[]> {
  const token = await getToken()
  if (!token) return []
  const userId = await getMyUserId(token)
  if (!userId) return []
  const res = await fetch(`${BASE}/api/users/${userId}/addresses`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return []
  return res.json()
}

export async function addAddress(
  data: { street: string; city: string; country: string; zipCode: string; isDefault: boolean }
): Promise<{ ok: boolean; address?: Address; error?: string }> {
  const token = await getToken()
  if (!token) return { ok: false, error: 'Não autenticado' }
  const userId = await getMyUserId(token)
  if (!userId) return { ok: false, error: 'Não autenticado' }
  const res = await fetch(`${BASE}/api/users/${userId}/addresses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { ok: false, error: body.message ?? 'Erro ao guardar morada' }
  }
  revalidatePath('/conta/moradas')
  return { ok: true, address: await res.json() }
}

export async function deleteAddress(addressId: string): Promise<void> {
  const token = await getToken()
  await fetch(`${BASE}/api/addresses/${addressId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/conta/moradas')
}
