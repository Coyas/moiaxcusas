'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export interface VariantRecord {
  id: string
  name: string
  priceOverride: number | null
  stock: number
}

export async function getVariants(productId: string): Promise<VariantRecord[]> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/products/${productId}/variants`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return []
  return res.json()
}

export async function addVariant(
  productId: string,
  data: { name: string; priceOverride: number | null; stock: number }
): Promise<{ ok: boolean; variant?: VariantRecord; error?: string }> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/products/${productId}/variants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { ok: false, error: body.message ?? 'Erro ao criar variante' }
  }
  revalidatePath(`/dashboard/produtos/${productId}`)
  return { ok: true, variant: await res.json() }
}

export async function deleteVariant(productId: string, variantId: string): Promise<void> {
  const token = await getToken()
  await fetch(`${BASE}/api/products/${productId}/variants/${variantId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath(`/dashboard/produtos/${productId}`)
}
