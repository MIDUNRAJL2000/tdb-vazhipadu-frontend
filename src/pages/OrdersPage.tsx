import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import { getOrders } from '../api/client'
import OrderFilters from '../components/OrderFilters'
import OrdersTable from '../components/OrdersTable'
import PageHeading from '../components/PageHeading'
import Pagination from '../components/Pagination'
import QueryError from '../components/QueryError'
import {
  type OrderFilterParam,
  filterInputNavigationState,
  hasOrderFilters,
  isFilterInputNavigation,
  readOrdersQuery,
  withFilter,
  withPage,
  withoutFilters,
} from '../lib/ordersSearchParams'

type CancelledOrderPosition = {
  orderId: string
  rowIndex: number
}

function isFocusLost(): boolean {
  return document.activeElement === null || document.activeElement === document.body
}

function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = readOrdersQuery(searchParams)
  const page = query.page ?? 1
  const [dateInput, setDateInput] = useState(query.date ?? '')
  const [phoneInput, setPhoneInput] = useState(query.phone ?? '')
  const location = useLocation()
  const navigationType = useNavigationType()
  const [syncedLocationKey, setSyncedLocationKey] = useState(location.key)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const statusSelectRef = useRef<HTMLSelectElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const cancelledOrderRef = useRef<CancelledOrderPosition | null>(null)

  if (location.key !== syncedLocationKey) {
    setSyncedLocationKey(location.key)
    if (navigationType === 'POP' || !isFilterInputNavigation(location.state)) {
      setDateInput(query.date ?? '')
      setPhoneInput(query.phone ?? '')
    }
  }

  const ordersQuery = useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    placeholderData: keepPreviousData,
  })

  const ordersPage = ordersQuery.data
  const pageCount = ordersPage ? Math.max(1, Math.ceil(ordersPage.total / ordersPage.pageSize)) : 1
  const isPageOutOfRange = ordersPage !== undefined && !ordersQuery.isPlaceholderData && page > pageCount

  useEffect(() => {
    if (isPageOutOfRange) {
      setSearchParams((current) => withPage(current, pageCount), { replace: true })
    }
  }, [isPageOutOfRange, pageCount, setSearchParams])

  useEffect(() => {
    const cancelledOrder = cancelledOrderRef.current
    if (!cancelledOrder || !ordersPage) {
      return
    }
    if (ordersPage.items.some((order) => order.id === cancelledOrder.orderId)) {
      return
    }
    cancelledOrderRef.current = null
    if (!isFocusLost()) {
      return
    }
    const rowHeaders = resultsRef.current?.querySelectorAll<HTMLElement>('th[scope="row"]') ?? []
    const focusTarget =
      rowHeaders.length > 0
        ? rowHeaders[Math.min(cancelledOrder.rowIndex, rowHeaders.length - 1)]
        : headingRef.current
    focusTarget?.focus()
  }, [ordersPage])

  function changeFilter(param: OrderFilterParam, value: string) {
    if (param === 'date') {
      setDateInput(value)
    }
    if (param === 'phone') {
      setPhoneInput(value)
    }
    if (param === 'status') {
      setSearchParams((current) => withFilter(current, param, value))
      return
    }
    setSearchParams((current) => withFilter(current, param, value), {
      replace: true,
      state: filterInputNavigationState,
    })
  }

  function changePage(nextPage: number) {
    setSearchParams((current) => withPage(current, nextPage))
  }

  function clearFiltersAndFocusStatus() {
    setSearchParams((current) => withoutFilters(current))
    statusSelectRef.current?.focus()
  }

  function focusHeadingAndRetry() {
    headingRef.current?.focus()
    void ordersQuery.refetch()
  }

  function rememberCancelledOrder(orderId: string) {
    if (query.status !== 'confirmed') {
      return
    }
    const rowIndex = ordersPage?.items.findIndex((order) => order.id === orderId) ?? 0
    cancelledOrderRef.current = { orderId, rowIndex: Math.max(rowIndex, 0) }
  }

  function renderResults() {
    if (ordersQuery.isError && !ordersPage) {
      return (
        <QueryError
          message={`Could not load orders. ${ordersQuery.error.message}`}
          onRetry={focusHeadingAndRetry}
        />
      )
    }
    if (!ordersPage || isPageOutOfRange) {
      return <p role="status">Loading orders…</p>
    }
    if (ordersPage.total === 0) {
      return (
        <div className="space-y-3 rounded border border-stone-300 bg-white p-4">
          <p>{hasOrderFilters(query) ? 'No orders match these filters' : 'No orders yet'}</p>
          {hasOrderFilters(query) && (
            <button
              type="button"
              onClick={clearFiltersAndFocusStatus}
              className="min-h-11 rounded bg-amber-800 px-4 py-2 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
            >
              Clear filters
            </button>
          )}
        </div>
      )
    }
    return (
      <div ref={resultsRef} className="space-y-4" aria-busy={ordersQuery.isPlaceholderData}>
        <OrdersTable orders={ordersPage.items} onOrderCancelled={rememberCancelledOrder} />
        <Pagination page={page} pageCount={pageCount} onPageChange={changePage} />
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <PageHeading ref={headingRef}>Orders</PageHeading>
      <OrderFilters
        statusSelectRef={statusSelectRef}
        values={{ status: query.status ?? '', date: dateInput, phone: phoneInput }}
        onFilterChange={changeFilter}
      />
      {renderResults()}
    </section>
  )
}

export default OrdersPage
