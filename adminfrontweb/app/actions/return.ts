'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function approveReturn(id: string) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''

  await fetch(`${BASE}/api/admin/returns/${id}/approve`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/devolucoes')
}

export async function rejectReturn(id: string) {
  const store = await cookies()
  const token = store.get('token')?.value ?? ''

  await fetch(`${BASE}/api/admin/returns/${id}/reject`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/dashboard/devolucoes')
}
