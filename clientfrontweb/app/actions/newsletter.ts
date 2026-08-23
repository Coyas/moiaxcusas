'use server'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

type FormState = { error?: string; ok?: boolean }

export async function subscribeToNewsletter(_prev: FormState | null, formData: FormData): Promise<FormState> {
  const email = formData.get('email') as string
  if (!email || !email.includes('@')) return { error: 'Indica um email válido.' }

  const res = await fetch(`${BASE}/api/newsletter/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao subscrever.' }
  }

  return { ok: true }
}

export async function unsubscribeFromNewsletter(_prev: FormState | null, formData: FormData): Promise<FormState> {
  const email = formData.get('email') as string
  if (!email || !email.includes('@')) return { error: 'Indica um email válido.' }

  const res = await fetch(`${BASE}/api/newsletter/unsubscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao cancelar a subscrição.' }
  }

  return { ok: true }
}
