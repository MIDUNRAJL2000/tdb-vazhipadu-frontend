import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import { getOrders } from '../api/client'
import OrderFilters from '../components/OrderFilters'
import OrdersTable from '../components/OrdersTable'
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

function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = readOrdersQuery(searchParams)
  const page = query.page ?? 1
  const [dateInput, setDateInput] = useState(query.date ?? '')
  const [phoneInput, setPhoneInput] = useState(query.phone ?? '')
  const location = useLocation()
  const navigationType = useNavigationType()
  const [syncedLocationKey, setSyncedLocationKey] = useState(location.key)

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

  function clearFilters() {
    setSearchParams((current) => withoutFilters(current))
  }

  function renderResults() {
    if (ordersQuery.isError && !ordersPage) {
      return (
        <QueryError
          message={`Could not load orders. ${ordersQuery.error.message}`}
          onRetry={() => void ordersQuery.refetch()}
        />
      )
    }
    if (!ordersPage || isPageOutOfRange) {
      return <p role="status">Loading orders…</p>
    }
    if (ordersPage.total === 0) {
      return (
        <div className="space-y-3 rounded border border-stone-200 bg-white p-4">
          <p>{hasOrderFilters(query) ? 'No orders match these filters' : 'No orders yet'}</p>
          {hasOrderFilters(query) && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded bg-amber-800 px-3 py-2 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
            >
              Clear filters
            </button>
          )}
        </div>
      )
    }
    return (
      <div className="space-y-4" aria-busy={ordersQuery.isPlaceholderData}>
        <OrdersTable orders={ordersPage.items} />
        <Pagination page={page} pageCount={pageCount} onPageChange={changePage} />
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Orders</h1>
      <OrderFilters
        values={{ status: query.status ?? '', date: dateInput, phone: phoneInput }}
        onFilterChange={changeFilter}
      />
      {renderResults()}
    </section>
  )
}

export default OrdersPage
