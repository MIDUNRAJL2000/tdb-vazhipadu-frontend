import { isMatch } from 'date-fns'
import type { OrdersQuery } from '../api/types'
import { isOrderStatus } from './orderStatus'

export const ORDER_FILTER_PARAMS = ['status', 'date', 'phone'] as const

export type OrderFilterParam = (typeof ORDER_FILTER_PARAMS)[number]

export type OrderFilterValues = Record<OrderFilterParam, string>

export function readPage(searchParams: URLSearchParams): number {
  const page = Number(searchParams.get('page'))
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function readOrdersQuery(searchParams: URLSearchParams): OrdersQuery {
  const status = searchParams.get('status')
  const date = searchParams.get('date') ?? ''
  const phone = searchParams.get('phone')?.trim() ?? ''
  return {
    status: isOrderStatus(status) ? status : undefined,
    date: isMatch(date, 'yyyy-MM-dd') ? date : undefined,
    phone: phone === '' ? undefined : phone,
    page: readPage(searchParams),
  }
}

export function hasOrderFilters(query: OrdersQuery): boolean {
  return Boolean(query.status || query.date || query.phone)
}

export function withFilter(
  searchParams: URLSearchParams,
  param: OrderFilterParam,
  value: string,
): URLSearchParams {
  const nextSearchParams = new URLSearchParams(searchParams)
  if (value === '') {
    nextSearchParams.delete(param)
  } else {
    nextSearchParams.set(param, value)
  }
  nextSearchParams.delete('page')
  return nextSearchParams
}

export function withPage(searchParams: URLSearchParams, page: number): URLSearchParams {
  const nextSearchParams = new URLSearchParams(searchParams)
  if (page <= 1) {
    nextSearchParams.delete('page')
  } else {
    nextSearchParams.set('page', String(page))
  }
  return nextSearchParams
}

export function withoutFilters(searchParams: URLSearchParams): URLSearchParams {
  const nextSearchParams = new URLSearchParams(searchParams)
  for (const param of [...ORDER_FILTER_PARAMS, 'page']) {
    nextSearchParams.delete(param)
  }
  return nextSearchParams
}

export const filterInputNavigationState = { source: 'order-filters' } as const

export function isFilterInputNavigation(state: unknown): state is typeof filterInputNavigationState {
  return (
    typeof state === 'object' &&
    state !== null &&
    'source' in state &&
    state.source === filterInputNavigationState.source
  )
}
