import { useId, type Ref } from 'react'
import { orderStatusLabels, orderStatuses } from '../lib/orderStatus'
import type { OrderFilterParam, OrderFilterValues } from '../lib/ordersSearchParams'

const fieldClassName =
  'min-h-11 w-full rounded border border-stone-500 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800'

type OrderFiltersProps = {
  values: OrderFilterValues
  onFilterChange: (param: OrderFilterParam, value: string) => void
  statusSelectRef?: Ref<HTMLSelectElement>
}

function OrderFilters({ values, onFilterChange, statusSelectRef }: OrderFiltersProps) {
  const statusId = useId()
  const dateId = useId()
  const phoneId = useId()

  return (
    <form
      role="search"
      aria-label="Filter orders"
      onSubmit={(event) => event.preventDefault()}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      <div className="min-w-0 space-y-1">
        <label htmlFor={statusId} className="block font-medium">
          Status
        </label>
        <select
          ref={statusSelectRef}
          id={statusId}
          value={values.status}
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
      <div className="min-w-0 space-y-1">
        <label htmlFor={dateId} className="block font-medium">
          Offering date
        </label>
        <input
          id={dateId}
          type="date"
          value={values.date}
          onChange={(event) => onFilterChange('date', event.target.value)}
          className={fieldClassName}
        />
      </div>
      <div className="min-w-0 space-y-1">
        <label htmlFor={phoneId} className="block font-medium">
          Phone number
        </label>
        <input
          id={phoneId}
          type="search"
          inputMode="numeric"
          autoComplete="off"
          value={values.phone}
          onChange={(event) => onFilterChange('phone', event.target.value)}
          className={fieldClassName}
        />
      </div>
    </form>
  )
}

export default OrderFilters
