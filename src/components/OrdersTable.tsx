import { useId } from 'react'
import type { Order } from '../api/types'
import OrderRow from './OrderRow'

const columnHeadings = ['Order', 'Offering date', 'Devotee', 'Offerings', 'Total', 'Status', 'Actions']

type OrdersTableProps = {
  orders: Order[]
  onOrderCancelled: (orderId: string) => void
}

function OrdersTable({ orders, onOrderCancelled }: OrdersTableProps) {
  const captionId = useId()

  return (
    <div className="rounded border border-stone-300 bg-white">
      <table role="table" aria-labelledby={captionId} className="block w-full text-left lg:table">
        <caption id={captionId} className="sr-only">Orders</caption>
        <thead role="rowgroup" className="bg-stone-100 text-sm max-lg:sr-only">
          <tr role="row">
            {columnHeadings.map((heading) => (
              <th
                key={heading}
                scope="col"
                role="columnheader"
                className={`px-3 py-2 font-semibold ${heading === 'Total' ? 'text-right' : ''}`}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block lg:table-row-group">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} onCancelled={onOrderCancelled} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OrdersTable
