import type { OrderStatus } from '../api/types'

export const orderStatusLabels: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
}

export const orderStatuses = Object.keys(orderStatusLabels) as OrderStatus[]

export function isOrderStatus(value: string | null): value is OrderStatus {
  return orderStatuses.some((status) => status === value)
}
