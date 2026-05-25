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

  const redirectTo = (formData.get('redirectTo') as string) || '/'
  redirect(redirectTo)
}

export async function register(_prev: { error?: string } | null, formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const phone = (formData.get('phone') as string) || undefined

  try {
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, phone }),
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      return { error: data.message ?? 'Erro ao criar conta' }
    }

    const data = await res.json()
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

  redirect('/')
}

export async function logout() {
  const store = await cookies()
  store.delete('token')
  store.delete('user-info')
  redirect('/')
}
