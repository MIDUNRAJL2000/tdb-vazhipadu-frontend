import type { Order } from '../api/types'
import OrderRow from './OrderRow'

const columnHeadings = ['Order', 'Offering date', 'Devotee', 'Offerings', 'Total', 'Status', 'Actions']

type OrdersTableProps = {
  orders: Order[]
}

function OrdersTable({ orders }: OrdersTableProps) {
  return (
    <div className="overflow-x-auto rounded border border-stone-200 bg-white">
      <table className="w-full text-left">
        <caption className="sr-only">Orders</caption>
        <thead className="bg-stone-100 text-sm">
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
        <tbody>
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OrdersTable
