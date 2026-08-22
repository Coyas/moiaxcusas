'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function approveReview(id: string) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''

  await fetch(`${BASE}/api/admin/reviews/${id}/approve`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/reviews')
}

export async function rejectReview(id: string) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''

  await fetch(`${BASE}/api/reviews/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/reviews')
}
