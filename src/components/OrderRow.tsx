import { format, parseISO } from 'date-fns'
import { useRef } from 'react'
import type { Order } from '../api/types'
import { formatRupees } from '../lib/formatRupees'
import CancelOrderButton from './CancelOrderButton'
import OrderStatusBadge from './OrderStatusBadge'
import StackedCellLabel from './StackedCellLabel'

const cellClassName = 'block break-words lg:table-cell lg:px-3 lg:py-3'

function describeOfferings(order: Order): string {
  return order.lines.map((line) => `${line.offeringName} × ${line.quantity}`).join(', ')
}

type OrderRowProps = {
  order: Order
  onCancelled: (orderId: string) => void
}

function OrderRow({ order, onCancelled }: OrderRowProps) {
  const rowHeaderRef = useRef<HTMLTableCellElement>(null)

  function focusRowHeaderAndReport() {
    rowHeaderRef.current?.focus()
    onCancelled(order.id)
  }

  return (
    <tr role="row" className="flex flex-col gap-2 border-t border-stone-200 p-4 align-top max-lg:first:border-t-0 lg:table-row lg:p-0">
      <th
        ref={rowHeaderRef}
        scope="row"
        role="rowheader"
        tabIndex={-1}
        className="block text-left text-lg font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-800 lg:table-cell lg:px-3 lg:py-3 lg:text-base lg:font-medium"
      >
        {order.id}
      </th>
      <td role="cell" className={cellClassName}>
        <StackedCellLabel label="Offering date" />
        <span className="whitespace-nowrap">{format(parseISO(order.offeringDate), 'd MMM yyyy')}</span>
      </td>
      <td role="cell" className={cellClassName}>
        <StackedCellLabel label="Devotee" />
        <span className="lg:block">{order.devoteeName}</span>{' '}
        <span className="block text-sm text-stone-700">{order.phone}</span>
      </td>
      <td role="cell" className={cellClassName}>
        <StackedCellLabel label="Offerings" />
        <span className="wrap-anywhere">{describeOfferings(order)}</span>
      </td>
      <td role="cell" className={`${cellClassName} lg:text-right lg:whitespace-nowrap`}>
        <StackedCellLabel label="Total" />
        {formatRupees(order.total)}
      </td>
      <td role="cell" className={cellClassName}>
        <StackedCellLabel label="Status" />
        <span aria-live="polite">
          <OrderStatusBadge status={order.status} />
        </span>
      </td>
      <td role="cell" className={`${cellClassName} max-lg:empty:hidden`}>
        {order.status === 'confirmed' && (
          <CancelOrderButton orderId={order.id} onCancelled={focusRowHeaderAndReport} />
        )}
      </td>
    </tr>
  )
}

export default OrderRow
