import { useId } from 'react'
import type { OrdersQuery } from '../api/types'
import { orderStatusLabels, orderStatuses } from '../lib/orderStatus'
import type { OrderFilterParam } from '../lib/ordersSearchParams'

const fieldClassName =
  'w-full rounded border border-stone-400 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800'

type OrderFiltersProps = {
  query: OrdersQuery
  onFilterChange: (param: OrderFilterParam, value: string) => void
}

function OrderFilters({ query, onFilterChange }: OrderFiltersProps) {
  const statusId = useId()
  const dateId = useId()
  const phoneId = useId()

  return (
    <form
      role="search"
      aria-label="Filter orders"
      onSubmit={(event) => event.preventDefault()}
      className="grid gap-3 sm:grid-cols-3"
    >
      <div className="space-y-1">
        <label htmlFor={statusId} className="block font-medium">
          Status
        </label>
        <select
          id={statusId}
          value={query.status ?? ''}
          onChange={(event) => onFilterChange('status', event.target.value)}
          className={fieldClassName}
        >
          <option value="">All</option>
          {orderStatuses.map((status) => (
            <option key={status} value={status}>
              {orderStatusLabels[status]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <label htmlFor={dateId} className="block font-medium">
          Offering date
        </label>
        <input
          id={dateId}
          type="date"
          defaultValue={query.date ?? ''}
          onChange={(event) => onFilterChange('date', event.target.value)}
          className={fieldClassName}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor={phoneId} className="block font-medium">
          Phone number
        </label>
        <input
          id={phoneId}
          type="search"
          inputMode="numeric"
          autoComplete="off"
          defaultValue={query.phone ?? ''}
          onChange={(event) => onFilterChange('phone', event.target.value)}
          className={fieldClassName}
        />
      </div>
    </form>
  )
}

export default OrderFilters
