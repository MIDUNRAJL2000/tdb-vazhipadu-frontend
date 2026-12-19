import type { Order } from '../api/types'
import OrderRow from './OrderRow'

const columnHeadings = ['Order', 'Offering date', 'Devotee', 'Offerings', 'Total', 'Status', 'Actions']

type OrdersTableProps = {
  orders: Order[]
  onOrderCancelled: (orderId: string) => void
}

function OrdersTable({ orders, onOrderCancelled }: OrdersTableProps) {
  return (
    <div className="rounded border border-stone-300 bg-white">
      <table className="block w-full text-left lg:table">
        <caption className="sr-only">Orders</caption>
        <thead className="bg-stone-100 text-sm max-lg:sr-only">
          <tr>
            {columnHeadings.map((heading) => (
              <th
                key={heading}
                scope="col"
                className={`px-3 py-2 font-semibold ${heading === 'Total' ? 'text-right' : ''}`}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block lg:table-row-group">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} onCancelled={onOrderCancelled} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OrdersTable
