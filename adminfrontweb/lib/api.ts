import { cookies } from 'next/headers'
import type { PageResponse, Product, Category, Order, User, Review, ReturnRequest, AnalyticsSummary, Coupon, NewsletterSubscriber, NewsletterCampaign } from './types'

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

async function get<T>(path: string): Promise<T> {
  const headers = await authHeaders()
  const res = await fetch(`${BASE}${path}`, { headers })
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`)
  return res.json()
}

// Products
export async function getProducts(page = 0, size = 20): Promise<PageResponse<Product>> {
  return get(`/api/products?page=${page}&size=${size}`)
}

export async function searchProducts(q: string, page = 0, size = 20): Promise<PageResponse<Product>> {
  return get(`/api/products/search?q=${encodeURIComponent(q)}&page=${page}&size=${size}`)
}

export async function getProduct(id: string): Promise<Product> {
  return get(`/api/products/${id}`)
}

// Categories
export async function getCategories(): Promise<Category[]> {
  return get('/api/categories')
}

// Orders
export async function getAllOrders(page = 0, size = 20, status?: string): Promise<PageResponse<Order>> {
  const statusParam = status ? `&status=${encodeURIComponent(status)}` : ''
  return get(`/api/admin/orders?page=${page}&size=${size}${statusParam}`)
}

export async function getOrder(id: string): Promise<Order> {
  return get(`/api/orders/${id}`)
}

// Users
export async function getUsers(page = 0, size = 20): Promise<PageResponse<User>> {
  return get(`/api/users?page=${page}&size=${size}`)
}

// Reviews
export async function getPendingReviews(page = 0, size = 20): Promise<PageResponse<Review>> {
  return get(`/api/admin/reviews/pending?page=${page}&size=${size}`)
}

// Returns
export async function getPendingReturns(page = 0, size = 20): Promise<PageResponse<ReturnRequest>> {
  return get(`/api/admin/returns?page=${page}&size=${size}`)
}

// Analytics
export async function getAnalyticsSummary(days = 30, topProductsLimit = 5): Promise<AnalyticsSummary> {
  return get(`/api/admin/analytics/summary?days=${days}&topProductsLimit=${topProductsLimit}`)
}

// Coupons
export async function getCoupons(page = 0, size = 20): Promise<PageResponse<Coupon>> {
  return get(`/api/admin/coupons?page=${page}&size=${size}`)
}

// Newsletter
export async function getNewsletterSubscribers(page = 0, size = 20): Promise<PageResponse<NewsletterSubscriber>> {
  return get(`/api/admin/newsletter/subscribers?page=${page}&size=${size}`)
}

export async function getNewsletterCampaigns(page = 0, size = 20): Promise<PageResponse<NewsletterCampaign>> {
  return get(`/api/admin/newsletter/campaigns?page=${page}&size=${size}`)
}
