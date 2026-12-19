import { useId, useState } from 'react'
import { formatRupees } from '../lib/formatRupees'
import {
  MAX_LINE_QUANTITY,
  MIN_LINE_QUANTITY,
  lineSubtotal,
  type CartLine as CartLineItem,
} from '../store/cartStore'

type CartLineProps = {
  line: CartLineItem
  onQuantityChange: (offeringId: string, quantity: number) => void
  onRemove: (offeringId: string) => void
  isLocked: boolean
}

const stepButtonClassName =
  'flex size-10 items-center justify-center rounded border border-stone-400 bg-white text-lg font-semibold hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 aria-disabled:cursor-not-allowed aria-disabled:text-stone-500 aria-disabled:hover:bg-white'

function CartLine({ line, onQuantityChange, onRemove, isLocked }: CartLineProps) {
  const quantityInputId = useId()
  const [quantityText, setQuantityText] = useState(String(line.quantity))
  const [lastSeenQuantity, setLastSeenQuantity] = useState(line.quantity)

  if (line.quantity !== lastSeenQuantity) {
    setLastSeenQuantity(line.quantity)
    setQuantityText(String(line.quantity))
  }

  const atMinimum = line.quantity <= MIN_LINE_QUANTITY
  const atMaximum = line.quantity >= MAX_LINE_QUANTITY

  function decreaseUnlessAtMinimumOrLocked() {
    if (!atMinimum && !isLocked) {
      onQuantityChange(line.offeringId, line.quantity - 1)
    }
  }

  function increaseUnlessAtMaximumOrLocked() {
    if (!atMaximum && !isLocked) {
      onQuantityChange(line.offeringId, line.quantity + 1)
    }
  }

  function removeUnlessLocked() {
    if (!isLocked) {
      onRemove(line.offeringId)
    }
  }

  function changeQuantityText(text: string) {
    setQuantityText(text)
    const typedQuantity = Number.parseInt(text, 10)
    if (!Number.isNaN(typedQuantity)) {
      onQuantityChange(line.offeringId, typedQuantity)
    }
  }

  return (
    <li className="flex flex-col gap-3 border-b border-stone-200 py-4 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">{line.name}</h3>
        <p className="text-stone-600">{formatRupees(line.unitPrice)} each</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={quantityInputId} className="text-sm font-medium">
            Quantity of {line.name}
          </label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Decrease quantity of ${line.name}`}
              onClick={decreaseUnlessAtMinimumOrLocked}
              aria-disabled={atMinimum || isLocked}
              className={stepButtonClassName}
            >
              −
            </button>
            <input
              id={quantityInputId}
              type="number"
              inputMode="numeric"
              min={MIN_LINE_QUANTITY}
              max={MAX_LINE_QUANTITY}
              step={1}
              value={quantityText}
              onChange={(event) => changeQuantityText(event.target.value)}
              onBlur={() => setQuantityText(String(line.quantity))}
              readOnly={isLocked}
              className="h-10 w-16 rounded border border-stone-400 bg-white px-2 text-center read-only:bg-stone-100 read-only:text-stone-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            />
            <button
              type="button"
              aria-label={`Increase quantity of ${line.name}`}
              onClick={increaseUnlessAtMaximumOrLocked}
              aria-disabled={atMaximum || isLocked}
              className={stepButtonClassName}
            >
              +
            </button>
          </div>
        </div>
        <p className="font-medium">Subtotal {formatRupees(lineSubtotal(line))}</p>
        <button
          type="button"
          onClick={removeUnlessLocked}
          aria-disabled={isLocked}
          className="rounded px-3 py-2 font-medium text-red-800 underline hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 aria-disabled:cursor-not-allowed aria-disabled:text-stone-500 aria-disabled:no-underline aria-disabled:hover:bg-transparent"
        >
          Remove <span className="sr-only">{line.name}</span>
        </button>
      </div>
    </li>
  )
}

export default CartLine
