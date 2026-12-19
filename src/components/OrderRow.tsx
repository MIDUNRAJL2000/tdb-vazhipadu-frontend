import { format, parseISO } from 'date-fns'
import type { Order } from '../api/types'
import { formatRupees } from '../lib/formatRupees'
import CancelOrderButton from './CancelOrderButton'
import OrderStatusBadge from './OrderStatusBadge'

function describeOfferings(order: Order): string {
  return order.lines.map((line) => `${line.offeringName} × ${line.quantity}`).join(', ')
}

type OrderRowProps = {
  order: Order
}

function OrderRow({ order }: OrderRowProps) {
  return (
    <tr className="border-t border-stone-200 align-top">
      <th scope="row" className="px-3 py-3 text-left font-medium whitespace-nowrap">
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
        <OrderStatusBadge status={order.status} />
      </td>
      <td className="px-3 py-3">
        {order.status === 'confirmed' && <CancelOrderButton orderId={order.id} />}
      </td>
    </tr>
  )
}

export default OrderRow
