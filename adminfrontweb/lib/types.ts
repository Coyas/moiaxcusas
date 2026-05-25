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
}

export interface Order {
  id: string
  status: string
  total: number
  addressId: string | null
  items: OrderItem[]
  paymentStatus: string | null
  createdAt: string
}

export interface User {
  id: string
  name: string
  email: string
  phone: string | null
  role: string
  createdAt: string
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
