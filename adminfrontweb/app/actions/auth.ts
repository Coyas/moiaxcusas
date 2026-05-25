'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export async function login(_prev: { error?: string } | null, formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  try {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      return { error: data.message ?? 'Credenciais inválidas' }
    }

    const data = await res.json()

    if (data.role !== 'ADMIN') {
      return { error: 'Acesso negado. Apenas administradores podem entrar aqui.' }
    }

    const store = await cookies()
    store.set('token', data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 86400,
    })
    store.set('user-info', JSON.stringify({ email: data.email, role: data.role, userId: data.userId ?? '' }), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 86400,
    })
  } catch {
    return { error: 'Erro de ligação ao servidor' }
  }

  redirect('/dashboard')
}

export async function logout() {
  const store = await cookies()
  store.delete('token')
  store.delete('user-info')
  redirect('/login')
}
