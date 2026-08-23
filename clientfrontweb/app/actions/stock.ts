'use server'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function notifyMe(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  const productId = formData.get('productId') as string
  const email = formData.get('email') as string

  if (!email || !email.includes('@')) return { error: 'Indica um email válido.' }

  const res = await fetch(`${BASE}/api/products/${productId}/notify-me`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    return { error: data.message ?? 'Erro ao registar o pedido.' }
  }

  return { ok: true }
}
