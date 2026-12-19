import { useEffect, useId, useRef, type KeyboardEvent } from 'react'

type ReplaceCartPromptProps = {
  offeringName: string
  cartTempleName: string
  offeringTempleName: string
  onReplace: () => void
  onKeep: () => void
}

function ReplaceCartPrompt({
  offeringName,
  cartTempleName,
  offeringTempleName,
  onReplace,
  onKeep,
}: ReplaceCartPromptProps) {
  const titleId = useId()
  const descriptionId = useId()
  const replaceButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    replaceButtonRef.current?.focus()
    return () => {
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus()
      }
    }
  }, [])

  function keepCartOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      onKeep()
    }
  }

  return (
    <div
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onKeyDown={keepCartOnEscape}
      className="flex flex-col gap-3 rounded border border-amber-400 bg-amber-50 p-4 text-amber-950"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        Replace your cart?
      </h2>
      <p id={descriptionId}>
        Your cart has offerings from {cartTempleName}. An order is for one temple, so adding{' '}
        {offeringName} from {offeringTempleName} empties your current cart.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          ref={replaceButtonRef}
          type="button"
          onClick={onReplace}
          className="rounded bg-amber-800 px-3 py-2 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Replace cart
        </button>
        <button
          type="button"
          onClick={onKeep}
          className="rounded border border-amber-800 bg-white px-3 py-2 font-medium text-amber-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Keep current cart
        </button>
      </div>
    </div>
  )
}

export default ReplaceCartPrompt
