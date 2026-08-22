'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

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

export async function updateProfile(
  _prev: { error?: string; success?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const token = await getToken()
  const userId = await getMyUserId(token)
  if (!userId) return { error: 'Não autenticado' }

  const res = await fetch(`${BASE}/api/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      name: formData.get('name') as string,
      phone: (formData.get('phone') as string) || null,
      nif: (formData.get('nif') as string) || null,
    }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao atualizar perfil' }
  }

  revalidatePath('/conta/perfil')
  return { success: true }
}

export async function changePassword(
  _prev: { error?: string; success?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; success?: boolean }> {
  const token = await getToken()
  const userId = await getMyUserId(token)
  if (!userId) return { error: 'Não autenticado' }

  const currentPassword = formData.get('currentPassword') as string
  const newPassword = formData.get('newPassword') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (newPassword !== confirmPassword) return { error: 'As passwords não coincidem' }
  if (newPassword.length < 6) return { error: 'A nova password deve ter pelo menos 6 caracteres' }

  const res = await fetch(`${BASE}/api/users/${userId}/password`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ currentPassword, newPassword }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao alterar password' }
  }

  return { success: true }
}
