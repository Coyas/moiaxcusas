'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function createReview(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  const store = await cookies()
  const token = store.get('token')?.value
  if (!token) return { error: 'Precisas de estar autenticado para avaliar.' }

  const productId = formData.get('productId') as string
  const rating = parseInt(formData.get('rating') as string, 10)
  const comment = (formData.get('comment') as string) || undefined

  if (!rating || rating < 1 || rating > 5) return { error: 'Seleciona uma classificação entre 1 e 5.' }

  const res = await fetch(`${BASE}/api/products/${productId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ rating, comment }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao submeter avaliação.' }
  }

  revalidatePath(`/produtos/${productId}`)
  return { ok: true }
}
