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
  avgRating: number | null
  reviewCount: number | null
  featured: boolean
  variants: ProductVariant[]
}

export interface ProductVariant {
  id: string
  name: string
  priceOverride: number | null
  stock: number
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
  children: Category[]
}

export interface Review {
  id: string
  userId: string
  userName: string
  rating: number
  comment: string | null
  createdAt: string
}

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  variantName: string | null
}

export interface OrderStatusHistoryEntry {
  status: string
  changedAt: string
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
  statusHistory: OrderStatusHistoryEntry[]
  shipment: Shipment | null
  couponCode: string | null
  discountAmount: number
}

export interface ReturnRequest {
  id: string
  orderId: string
  reason: string
  status: string
  createdAt: string
  resolvedAt: string | null
}

export interface Address {
  id: string
  street: string
  city: string
  country: string
  zipCode: string
  isDefault: boolean
}

export interface CartItem {
  productId: string
  name: string
  price: number
  quantity: number
  imageUrl?: string
  variantId?: string
  variantName?: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface UserInfo {
  email: string
  role: string
  userId: string
}
