import type { Nakshatra } from '../lib/nakshatras'

export type Temple = {
  id: string
  name: string
  location: string
}

export type Offering = {
  id: string
  templeId: string
  name: string
  price: number
  active: boolean
}

export type OrderStatus = 'confirmed' | 'cancelled'

export type OrderLine = {
  offeringId: string
  offeringName: string
  unitPrice: number
  quantity: number
}

export type Order = {
  id: string
  templeId: string
  devoteeName: string
  phone: string
  nakshatra: Nakshatra
  offeringDate: string
  lines: OrderLine[]
  total: number
  status: OrderStatus
  createdAt: string
}

export type CreateOrderLine = {
  offeringId: string
  quantity: number
}

export type CreateOrderRequest = {
  templeId: string
  devoteeName: string
  phone: string
  nakshatra: Nakshatra
  offeringDate: string
  lines: CreateOrderLine[]
}

export type OrdersQuery = {
  status?: OrderStatus
  date?: string
  phone?: string
  page?: number
  pageSize?: number
}

export type Paginated<Item> = {
  items: Item[]
  total: number
  page: number
  pageSize: number
}
