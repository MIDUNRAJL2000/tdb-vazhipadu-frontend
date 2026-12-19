import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import type { Order } from '../api/types'
import { formatOfferingDay } from '../lib/formatOfferingDay'
import { formatRupees } from '../lib/formatRupees'

type OrderConfirmationProps = {
  order: Order
  templeName?: string
  onBookAnotherOffering: () => void
}

function OrderConfirmation({ order, templeName, onBookAnotherOffering }: OrderConfirmationProps) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section
      aria-labelledby={headingId}
      className="flex max-w-xl flex-col gap-4 rounded border border-green-300 bg-green-50 p-4 sm:p-6"
    >
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-xl font-semibold text-green-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        Order placed
      </h2>
      <p>
        Thank you, {order.devoteeName}. Your offerings are booked
        {templeName ? ` at ${templeName}` : ''}.
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="font-medium">Order number</dt>
        <dd className="font-mono break-all">{order.id}</dd>
        <dt className="font-medium">Offering date</dt>
        <dd>{formatOfferingDay(order.offeringDate)}</dd>
        <dt className="font-medium">Total</dt>
        <dd className="font-semibold">{formatRupees(order.total)}</dd>
      </dl>
      <ul aria-label="Booked offerings" className="flex flex-col gap-1">
        {order.lines.map((line) => (
          <li key={line.offeringId} className="flex justify-between gap-4">
            <span className="min-w-0 wrap-anywhere">
              {line.offeringName} × {line.quantity}
            </span>
            <span className="shrink-0">{formatRupees(line.unitPrice * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/"
        onClick={onBookAnotherOffering}
        className="inline-flex min-h-11 items-center self-start rounded bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        Book another offering
      </Link>
    </section>
  )
}

export default OrderConfirmation
