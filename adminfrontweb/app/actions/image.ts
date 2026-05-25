'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export interface ImageRecord {
  id: string
  url: string
  isPrimary: boolean
}

export async function getProductImages(productId: string): Promise<ImageRecord[]> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/products/${productId}/images`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return []
  return res.json()
}

export async function uploadProductImage(
  productId: string,
  formData: FormData
): Promise<{ ok: boolean; image?: ImageRecord; error?: string }> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/products/${productId}/images`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { ok: false, error: body.message ?? 'Erro ao carregar imagem' }
  }
  revalidatePath(`/dashboard/produtos/${productId}`)
  return { ok: true, image: await res.json() }
}

export async function deleteProductImage(
  productId: string,
  imageId: string
): Promise<void> {
  const token = await getToken()
  await fetch(`${BASE}/api/products/images/${imageId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath(`/dashboard/produtos/${productId}`)
}

export async function setImagePrimary(
  productId: string,
  imageId: string
): Promise<void> {
  const token = await getToken()
  await fetch(`${BASE}/api/products/images/${imageId}/primary`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath(`/dashboard/produtos/${productId}`)
}
