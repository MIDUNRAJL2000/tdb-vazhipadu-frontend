import { useId, useRef } from 'react'
import { Link } from 'react-router'
import { formatRupees } from '../lib/formatRupees'
import { cartTotal, useCartStore } from '../store/cartStore'
import CartLine from './CartLine'

type CartProps = {
  templeName?: string
  isLocked?: boolean
}

function Cart({ templeName, isLocked = false }: CartProps) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const lines = useCartStore((cart) => cart.lines)
  const setQuantity = useCartStore((cart) => cart.setQuantity)
  const removeOffering = useCartStore((cart) => cart.removeOffering)

  function removeLineAndKeepFocus(offeringId: string) {
    removeOffering(offeringId)
    headingRef.current?.focus()
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-xl font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        Your cart
      </h2>
      {lines.length === 0 ? (
        <div className="flex flex-col items-start gap-2">
          <p>Your cart is empty.</p>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-medium text-amber-900 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            Browse offerings
          </Link>
        </div>
      ) : (
        <>
          {templeName && <p className="break-words text-stone-700">Offerings at {templeName}</p>}
          {isLocked && (
            <p className="text-stone-700">
              Your cart cannot be changed while the order is being placed.
            </p>
          )}
          <ul aria-label="Cart items" className="rounded border border-stone-300 bg-white px-4">
            {lines.map((line) => (
              <CartLine
                key={line.offeringId}
                line={line}
                onQuantityChange={setQuantity}
                onRemove={removeLineAndKeepFocus}
                isLocked={isLocked}
              />
            ))}
          </ul>
          <output
            aria-live="polite"
            aria-label="Cart total"
            className="flex justify-between rounded bg-amber-50 px-4 py-3 text-lg font-semibold"
          >
            <span>Total</span>
            <span>{formatRupees(cartTotal(lines))}</span>
          </output>
        </>
      )}
    </section>
  )
}

export default Cart
