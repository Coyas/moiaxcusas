import { cookies } from 'next/headers'
import type { PageResponse, Product, Category, Order, Review, Address, ReturnRequest } from './types'

const BASE = process.env.API_URL ?? 'http://localhost:8090'

export interface Me {
  email: string
  name: string
  role: string
  userId: string
}

export async function getMe(): Promise<Me | null> {
  const store = await cookies()
  const token = store.get('token')?.value
  if (!token) return null
  const res = await fetch(`${BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 0 },
  })
  if (!res.ok) return null
  return res.json()
}

async function authHeaders(): Promise<HeadersInit> {
  const store = await cookies()
  const token = store.get('token')?.value
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function get<T>(path: string, auth = false): Promise<T> {
  const headers: HeadersInit = auth ? await authHeaders() : {}
  const res = await fetch(`${BASE}${path}`, { headers })
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`)
  return res.json()
}

export interface ProductQueryParams {
  sort?: string
  minPrice?: number
  maxPrice?: number
}

function productQueryString(page: number, size: number, params?: ProductQueryParams): string {
  const usp = new URLSearchParams({ page: String(page), size: String(size) })
  if (params?.sort) usp.set('sort', params.sort)
  if (params?.minPrice != null) usp.set('minPrice', String(params.minPrice))
  if (params?.maxPrice != null) usp.set('maxPrice', String(params.maxPrice))
  return usp.toString()
}

export async function getProducts(page = 0, size = 12, params?: ProductQueryParams): Promise<PageResponse<Product>> {
  return get(`/api/products?${productQueryString(page, size, params)}`)
}

export async function getProductsByCategory(categoryId: string, page = 0, size = 12, params?: ProductQueryParams): Promise<PageResponse<Product>> {
  return get(`/api/products/category/${categoryId}?${productQueryString(page, size, params)}`)
}

export async function searchProducts(q: string, page = 0, size = 12, params?: ProductQueryParams): Promise<PageResponse<Product>> {
  return get(`/api/products/search?q=${encodeURIComponent(q)}&${productQueryString(page, size, params)}`)
}

export async function getProduct(id: string): Promise<Product> {
  return get(`/api/products/${id}`)
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return get(`/api/products/featured?limit=${limit}`)
}

export async function getCategories(): Promise<Category[]> {
  return get('/api/categories')
}

export async function getProductReviews(productId: string, page = 0): Promise<PageResponse<Review>> {
  return get(`/api/products/${productId}/reviews?page=${page}&size=10`)
}

export async function getOrders(page = 0): Promise<PageResponse<Order>> {
  return get(`/api/orders?page=${page}&size=10`, true)
}

export async function getOrder(id: string): Promise<Order> {
  return get(`/api/orders/${id}`, true)
}

export async function getReturnRequest(orderId: string): Promise<ReturnRequest | null> {
  const headers = await authHeaders()
  const res = await fetch(`${BASE}/api/orders/${orderId}/return`, { headers, next: { revalidate: 0 } })
  if (!res.ok) return null
  return res.json()
}

export async function getUserAddresses(userId: string): Promise<Address[]> {
  return get(`/api/users/${userId}/addresses`, true)
}

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string | null
  nif: string | null
  role: string
  createdAt: string
}

export async function getUserProfile(userId: string): Promise<UserProfile> {
  return get(`/api/users/${userId}`, true)
}
