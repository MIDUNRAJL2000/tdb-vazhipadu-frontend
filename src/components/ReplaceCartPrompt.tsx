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
  const promptRef = useRef<HTMLDivElement>(null)
  const replaceButtonRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const focusedElement = document.activeElement
    if (focusedElement instanceof HTMLElement && !promptRef.current?.contains(focusedElement)) {
      openerRef.current = focusedElement
    }
    replaceButtonRef.current?.focus()
  }, [])

  function closeAndRefocusOpener(close: () => void) {
    openerRef.current?.focus()
    close()
  }

  function keepCartOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      closeAndRefocusOpener(onKeep)
    }
  }

  return (
    <div
      ref={promptRef}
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
          onClick={() => closeAndRefocusOpener(onReplace)}
          className="min-h-11 rounded bg-amber-800 px-3 py-2 font-medium text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Replace cart
        </button>
        <button
          type="button"
          onClick={() => closeAndRefocusOpener(onKeep)}
          className="min-h-11 rounded border border-amber-800 bg-white px-3 py-2 font-medium text-amber-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Keep current cart
        </button>
      </div>
    </div>
  )
}

export default ReplaceCartPrompt
