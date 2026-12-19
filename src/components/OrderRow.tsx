import { format, parseISO } from 'date-fns'
import { useRef } from 'react'
import type { Order } from '../api/types'
import { formatRupees } from '../lib/formatRupees'
import CancelOrderButton from './CancelOrderButton'
import OrderStatusBadge from './OrderStatusBadge'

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
    <tr className="border-t border-stone-200 align-top">
      <th
        ref={rowHeaderRef}
        scope="row"
        tabIndex={-1}
        className="px-3 py-3 text-left font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-800"
      >
        {order.id}
      </th>
      <td className="px-3 py-3 whitespace-nowrap">{format(parseISO(order.offeringDate), 'd MMM yyyy')}</td>
      <td className="px-3 py-3">
        <span className="block">{order.devoteeName}</span>
        <span className="block text-sm text-stone-600">{order.phone}</span>
      </td>
      <td className="px-3 py-3">{describeOfferings(order)}</td>
      <td className="px-3 py-3 text-right whitespace-nowrap">{formatRupees(order.total)}</td>
      <td className="px-3 py-3">
        <span aria-live="polite">
          <OrderStatusBadge status={order.status} />
        </span>
      </td>
      <td className="px-3 py-3">
        {order.status === 'confirmed' && (
          <CancelOrderButton orderId={order.id} onCancelled={focusRowHeaderAndReport} />
        )}
      </td>
    </tr>
  )
}

export default OrderRow
