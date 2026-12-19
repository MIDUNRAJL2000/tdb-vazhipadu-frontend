import { useId } from 'react'
import type { Offering } from '../api/types'
import { formatRupees } from '../lib/formatRupees'
import { MAX_LINE_QUANTITY, useCartStore } from '../store/cartStore'

type OfferingCardProps = {
  offering: Offering
  onAddToCart: (offering: Offering) => void
}

function OfferingCard({ offering, onAddToCart }: OfferingCardProps) {
  const quantityInCartId = useId()
  const quantityInCart = useCartStore((cart) =>
    cart.templeId === offering.templeId
      ? (cart.lines.find((line) => line.offeringId === offering.id)?.quantity ?? 0)
      : 0,
  )
  const reachedMaximum = quantityInCart >= MAX_LINE_QUANTITY
  const cardClassName = offering.active
    ? 'border-stone-300 bg-white'
    : 'border-stone-300 bg-stone-100 text-stone-700'

  function addUnlessAtMaximum() {
    if (!reachedMaximum) {
      onAddToCart(offering)
    }
  }

  return (
    <article
      aria-label={offering.name}
      className={`flex h-full min-w-0 flex-col gap-1 rounded border p-4 ${cardClassName}`}
    >
      <h2 className="text-lg font-semibold wrap-anywhere">{offering.name}</h2>
      <p className="text-base">{formatRupees(offering.price)}</p>
      {!offering.active && <p className="text-sm italic">Not available for booking</p>}
      {offering.active && (
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            onClick={addUnlessAtMaximum}
            aria-disabled={reachedMaximum}
            aria-describedby={quantityInCart > 0 ? quantityInCartId : undefined}
            className="min-h-11 rounded bg-amber-800 px-3 py-2 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 aria-disabled:cursor-not-allowed aria-disabled:bg-stone-700 aria-disabled:hover:bg-stone-700"
          >
            Add <span className="sr-only">{offering.name}</span> to cart
          </button>
          {quantityInCart > 0 && (
            <p id={quantityInCartId} className="text-sm text-stone-700">
              {reachedMaximum ? `${quantityInCart} in cart (maximum)` : `${quantityInCart} in cart`}
            </p>
          )}
        </div>
      )}
    </article>
  )
}

export default OfferingCard
