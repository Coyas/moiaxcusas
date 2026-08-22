'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export async function createProduct(
  _prev: { error?: string; createdId?: string } | null,
  formData: FormData
): Promise<{ error?: string; createdId?: string }> {
  const token = await getToken()
  const body = {
    name: formData.get('name'),
    description: formData.get('description') || null,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string, 10),
    categoryId: formData.get('categoryId') || null,
  }

  const res = await fetch(`${BASE}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao criar produto' }
  }

  revalidatePath('/dashboard/produtos')
  const created = await res.json()
  return { createdId: created.id }
}

export async function updateProduct(_prev: { error?: string } | null, formData: FormData) {
  const token = await getToken()
  const id = formData.get('id') as string
  const body = {
    name: formData.get('name'),
    description: formData.get('description') || null,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string, 10),
    categoryId: formData.get('categoryId') || null,
  }

  const res = await fetch(`${BASE}/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao atualizar produto' }
  }

  revalidatePath('/dashboard/produtos')
  redirect('/dashboard/produtos')
}

export async function deleteProduct(id: string) {
  const token = await getToken()
  await fetch(`${BASE}/api/products/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/produtos')
}

export async function toggleFeatured(id: string, featured: boolean) {
  const token = await getToken()
  await fetch(`${BASE}/api/products/${id}/featured?featured=${featured}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/produtos')
}

export async function bulkUpdateProducts(
  productIds: string[],
  updates: { status?: string; categoryId?: string }
): Promise<{ error?: string; ok?: boolean }> {
  const token = await getToken()
  const res = await fetch(`${BASE}/api/products/bulk-update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ productIds, ...updates }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao atualizar produtos' }
  }

  revalidatePath('/dashboard/produtos')
  return { ok: true }
}
