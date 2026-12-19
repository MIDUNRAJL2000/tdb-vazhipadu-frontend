import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { cancelOrder } from '../api/client'
import type { Order, Paginated } from '../api/types'

const buttonClassName =
  'min-h-11 rounded px-3 py-2 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800'

function replaceOrder(ordersPage: Paginated<Order> | undefined, updatedOrder: Order) {
  if (!ordersPage) {
    return ordersPage
  }
  return {
    ...ordersPage,
    items: ordersPage.items.map((order) => (order.id === updatedOrder.id ? updatedOrder : order)),
  }
}

type CancelOrderButtonProps = {
  orderId: string
  onCancelled: () => void
}

function CancelOrderButton({ orderId, onCancelled }: CancelOrderButtonProps) {
  const queryClient = useQueryClient()
  const [isConfirming, setIsConfirming] = useState(false)
  const startButtonRef = useRef<HTMLButtonElement>(null)
  const keepButtonRef = useRef<HTMLButtonElement>(null)
  const promptId = useId()
  const errorId = useId()

  const cancelMutation = useMutation({
    mutationFn: () => cancelOrder(orderId),
    onSuccess: (cancelledOrder) => {
      queryClient.setQueriesData<Paginated<Order>>({ queryKey: ['orders'] }, (ordersPage) =>
        replaceOrder(ordersPage, cancelledOrder),
      )
      onCancelled()
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  function startConfirming() {
    flushSync(() => setIsConfirming(true))
    keepButtonRef.current?.focus()
  }

  function confirmUnlessCancelling() {
    if (!cancelMutation.isPending) {
      cancelMutation.mutate()
    }
  }

  function keepOrder() {
    cancelMutation.reset()
    flushSync(() => setIsConfirming(false))
    startButtonRef.current?.focus()
  }

  if (!isConfirming) {
    return (
      <button
        ref={startButtonRef}
        type="button"
        onClick={startConfirming}
        aria-label={`Cancel order ${orderId}`}
        className={`${buttonClassName} border border-red-700 bg-white text-red-800 hover:bg-red-50`}
      >
        Cancel order
      </button>
    )
  }

  return (
    <div role="group" aria-labelledby={promptId} className="space-y-2">
      <p id={promptId} className="text-sm font-medium">
        Cancel order {orderId}?
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={confirmUnlessCancelling}
          aria-disabled={cancelMutation.isPending}
          aria-describedby={cancelMutation.isError ? errorId : undefined}
          className={`${buttonClassName} bg-red-700 text-white hover:bg-red-800 aria-disabled:cursor-wait aria-disabled:bg-red-900`}
        >
          {cancelMutation.isPending ? 'Cancelling…' : 'Yes, cancel'}
        </button>
        <button
          ref={keepButtonRef}
          type="button"
          onClick={keepOrder}
          className={`${buttonClassName} border border-stone-500 bg-white hover:bg-stone-100`}
        >
          Keep order
        </button>
      </div>
      {cancelMutation.isError && (
        <p id={errorId} role="alert" className="text-sm text-red-800">
          Could not cancel order {orderId}. {cancelMutation.error.message}
        </p>
      )}
    </div>
  )
}

export default CancelOrderButton
