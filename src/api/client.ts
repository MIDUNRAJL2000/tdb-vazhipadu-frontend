import { FIRST_ORDER_NUMBER, createSeedOrders, formatOrderId, seedOfferings, seedTemples } from './seed'
import type {
  CreateOrderRequest,
  Offering,
  Order,
  OrderLine,
  OrdersQuery,
  Paginated,
  Temple,
} from './types'

export const apiConfig = {
  minDelayMs: 200,
  maxDelayMs: 1000,
  failureRate: 0.1,
}

export const DEFAULT_PAGE_SIZE = 10

export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

const temples: Temple[] = structuredClone(seedTemples)
const offerings: Offering[] = structuredClone(seedOfferings)
const orders: Order[] = createSeedOrders()
let nextOrderNumber = FIRST_ORDER_NUMBER + orders.length

function randomDelayMs(): number {
  const { minDelayMs, maxDelayMs } = apiConfig
  return minDelayMs + Math.random() * Math.max(0, maxDelayMs - minDelayMs)
}

async function simulateNetwork<Result>(operation: () => Result): Promise<Result> {
  await new Promise((resolve) => setTimeout(resolve, randomDelayMs()))
  if (Math.random() < apiConfig.failureRate) {
    throw new ApiError('Network error. Please try again.')
  }
  return structuredClone(operation())
}

function findTemple(templeId: string): Temple {
  const temple = temples.find((candidate) => candidate.id === templeId)
  if (!temple) {
    throw new ApiError(`Temple ${templeId} not found`)
  }
  return temple
}

function buildOrderLines(request: CreateOrderRequest): OrderLine[] {
  if (request.lines.length === 0) {
    throw new ApiError('An order needs at least one offering')
  }
  return request.lines.map(({ offeringId, quantity }) => {
    const offering = offerings.find(
      (candidate) => candidate.id === offeringId && candidate.templeId === request.templeId,
    )
    if (!offering) {
      throw new ApiError(`Offering ${offeringId} not found at this temple`)
    }
    if (!offering.active) {
      throw new ApiError(`${offering.name} is not available for booking`)
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(`Quantity for ${offering.name} must be a whole number of at least 1`)
    }
    return {
      offeringId: offering.id,
      offeringName: offering.name,
      unitPrice: offering.price,
      quantity,
    }
  })
}

function matchesQuery(order: Order, query: OrdersQuery): boolean {
  const phoneDigits = query.phone?.replace(/\D/g, '') ?? ''
  if (query.status && order.status !== query.status) {
    return false
  }
  if (query.date && order.offeringDate !== query.date) {
    return false
  }
  return phoneDigits === '' || order.phone.includes(phoneDigits)
}

export function getTemples(): Promise<Temple[]> {
  return simulateNetwork(() => temples)
}

export function getOfferings(templeId: string): Promise<Offering[]> {
  return simulateNetwork(() => {
    findTemple(templeId)
    return offerings.filter((offering) => offering.templeId === templeId)
  })
}

export function createOrder(request: CreateOrderRequest): Promise<Order> {
  return simulateNetwork(() => {
    findTemple(request.templeId)
    if (request.devoteeName.trim() === '') {
      throw new ApiError('Devotee name is required')
    }
    const lines = buildOrderLines(request)
    const order: Order = {
      id: formatOrderId(nextOrderNumber),
      templeId: request.templeId,
      devoteeName: request.devoteeName.trim(),
      phone: request.phone,
      nakshatra: request.nakshatra,
      offeringDate: request.offeringDate,
      lines,
      total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    }
    nextOrderNumber += 1
    orders.push(order)
    return order
  })
}

export function getOrders(query: OrdersQuery = {}): Promise<Paginated<Order>> {
  return simulateNetwork(() => {
    const page = Math.max(1, Math.floor(query.page ?? 1))
    const pageSize = Math.max(1, Math.floor(query.pageSize ?? DEFAULT_PAGE_SIZE))
    const matchingOrders = orders
      .filter((order) => matchesQuery(order, query))
      .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    const start = (page - 1) * pageSize
    return {
      items: matchingOrders.slice(start, start + pageSize),
      total: matchingOrders.length,
      page,
      pageSize,
    }
  })
}

export function cancelOrder(orderId: string): Promise<Order> {
  return simulateNetwork(() => {
    const order = orders.find((candidate) => candidate.id === orderId)
    if (!order) {
      throw new ApiError(`Order ${orderId} not found`)
    }
    order.status = 'cancelled'
    return order
  })
}
