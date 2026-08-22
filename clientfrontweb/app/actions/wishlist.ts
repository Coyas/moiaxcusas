'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import type { Product } from '@/lib/types'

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

export async function getWishlist(): Promise<Product[]> {
  const token = await getToken()
  if (!token) return []
  const userId = await getMyUserId(token)
  if (!userId) return []
  const res = await fetch(`${BASE}/api/users/${userId}/wishlist`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 0 },
  })
  if (!res.ok) return []
  return res.json()
}

export async function addToWishlist(productId: string): Promise<void> {
  const token = await getToken()
  if (!token) return
  const userId = await getMyUserId(token)
  if (!userId) return
  await fetch(`${BASE}/api/users/${userId}/wishlist/${productId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/conta/wishlist')
}

export async function removeFromWishlist(productId: string): Promise<void> {
  const token = await getToken()
  if (!token) return
  const userId = await getMyUserId(token)
  if (!userId) return
  await fetch(`${BASE}/api/users/${userId}/wishlist/${productId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  revalidatePath('/conta/wishlist')
}
