import type { OrderStatus } from '../api/types'
import { orderStatusLabels } from '../lib/orderStatus'

const statusClassNames: Record<OrderStatus, string> = {
  confirmed: 'border-green-700 bg-green-50 text-green-900',
  cancelled: 'border-stone-500 bg-stone-100 text-stone-700 line-through decoration-1',
}

type OrderStatusBadgeProps = {
  status: OrderStatus
}

function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-sm font-medium ${statusClassNames[status]}`}
    >
      {orderStatusLabels[status]}
    </span>
  )
}

export default OrderStatusBadge
