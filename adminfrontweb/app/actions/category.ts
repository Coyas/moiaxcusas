'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export async function createCategory(_prev: { error?: string } | null, formData: FormData) {
  const token = await getToken()
  const body = {
    name: formData.get('name'),
    slug: formData.get('slug'),
    parentId: formData.get('parentId') || null,
  }

  const res = await fetch(`${BASE}/api/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao criar categoria' }
  }

  revalidatePath('/dashboard/categorias')
  redirect('/dashboard/categorias')
}

export async function updateCategory(_prev: { error?: string } | null, formData: FormData) {
  const token = await getToken()
  const id = formData.get('id') as string
  const body = {
    name: formData.get('name'),
    slug: formData.get('slug'),
    parentId: formData.get('parentId') || null,
  }

  const res = await fetch(`${BASE}/api/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao atualizar categoria' }
  }

  revalidatePath('/dashboard/categorias')
  redirect('/dashboard/categorias')
}

export async function deleteCategory(id: string) {
  const token = await getToken()
  await fetch(`${BASE}/api/categories/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/categorias')
}
