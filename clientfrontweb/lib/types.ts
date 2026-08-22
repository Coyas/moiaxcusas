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
}

export interface OrderStatusHistoryEntry {
  status: string
  changedAt: string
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
  trackingNumber: string | null
  carrier: string | null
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
