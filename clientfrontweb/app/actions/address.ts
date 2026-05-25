'use server'

import { cookies } from 'next/headers'
import type { Address } from '@/lib/types'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export async function getAddresses(userId: string): Promise<Address[]> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/users/${userId}/addresses`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return []
  return res.json()
}

export async function addAddress(
  userId: string,
  data: { street: string; city: string; country: string; zipCode: string; isDefault: boolean }
): Promise<{ ok: boolean; address?: Address; error?: string }> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/users/${userId}/addresses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { ok: false, error: body.message ?? 'Erro ao guardar morada' }
  }
  return { ok: true, address: await res.json() }
}
