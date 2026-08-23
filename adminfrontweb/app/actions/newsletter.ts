'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

async function getToken() {
  const store = await cookies()
  return store.get('token')?.value ?? ''
}

export async function sendCampaign(_prev: { error?: string } | null, formData: FormData) {
  const token = await getToken()

  const couponCode = (formData.get('couponCode') as string)?.trim()

  const body = {
    subject: (formData.get('subject') as string)?.trim(),
    body: (formData.get('body') as string)?.trim(),
    couponCode: couponCode ? couponCode.toUpperCase() : null,
  }

  const res = await fetch(`${BASE}/api/admin/newsletter/campaigns`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao enviar campanha' }
  }

  revalidatePath('/dashboard/newsletter')
  return { error: undefined }
}
