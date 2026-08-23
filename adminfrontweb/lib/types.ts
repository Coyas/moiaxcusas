export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  stock: number
  status: string
  categoryId: string | null
  categoryName: string | null
  imageUrls: string[]
  createdAt: string
  featured: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
  children: Category[]
}

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  variantName: string | null
}

export interface Shipment {
  id: string
  orderId: string
  carrier: string
  status: string
  trackingNumber: string | null
  trackingUrl: string | null
  createdAt: string
  dispatchedAt: string | null
  deliveredAt: string | null
}

export interface Order {
  id: string
  status: string
  total: number
  addressId: string | null
  items: OrderItem[]
  paymentStatus: string | null
  createdAt: string
  shipment: Shipment | null
  couponCode: string | null
  discountAmount: number
}

export interface Coupon {
  id: string
  code: string
  discountType: string
  discountValue: number
  active: boolean
  maxUses: number | null
  usesCount: number
  expiresAt: string | null
  createdAt: string
}

export interface Review {
  id: string
  userId: string
  userName: string
  rating: number
  comment: string | null
  createdAt: string
  approved: boolean
  productId: string
  productName: string
}

export interface ReturnRequest {
  id: string
  orderId: string
  reason: string
  status: string
  createdAt: string
  resolvedAt: string | null
}

export interface User {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  createdAt: string
}

export interface DailyRevenuePoint {
  day: string
  revenue: number
  orderCount: number
}

export interface TopProduct {
  productId: string
  productName: string
  unitsSold: number
  revenue: number
}

export interface AnalyticsSummary {
  dailyRevenue: DailyRevenuePoint[]
  topProducts: TopProduct[]
}

export interface NewsletterSubscriber {
  id: string
  email: string
  active: boolean
  createdAt: string
}

export interface NewsletterCampaign {
  id: string
  subject: string
  body: string
  recipientCount: number
  couponCode: string | null
  sentAt: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface AdminInfo {
  email: string
  role: string
  userId: string
}
