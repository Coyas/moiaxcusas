'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import sharp from 'sharp'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function processImage(file: File): Promise<{ buffer: Buffer; filename: string }> {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = await sharp(Buffer.from(arrayBuffer))
    .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer()
  const filename = file.name.replace(/\.[^.]+$/, '') + '.webp'
  return { buffer, filename }
}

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
  const file = formData.get('file') as File | null
  if (!file) return { ok: false, error: 'Ficheiro em falta' }

  const { buffer, filename } = await processImage(file)

  const processed = new FormData()
  processed.append('file', new Blob([new Uint8Array(buffer)], { type: 'image/webp' }), filename)

  const res = await fetch(`${BASE}/api/products/${productId}/images`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: processed,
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
