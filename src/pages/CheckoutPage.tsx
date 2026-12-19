import { useIsMutating, useMutation, useQuery } from '@tanstack/react-query'
import { useRef, type ReactNode } from 'react'
import { createOrder, getTemples } from '../api/client'
import Cart from '../components/Cart'
import LoadingMessage from '../components/LoadingMessage'
import OrderConfirmation from '../components/OrderConfirmation'
import OrderForm from '../components/OrderForm'
import PageHeading from '../components/PageHeading'
import QueryError from '../components/QueryError'
import type { OrderFormValues } from '../lib/orderFormSchema'
import { toCreateOrderRequest } from '../lib/toCreateOrderRequest'
import { useCartStore } from '../store/cartStore'
import { useLastOrderStore } from '../store/lastOrderStore'

const CREATE_ORDER_MUTATION_KEY = ['createOrder']

function CheckoutPage() {
  const templeId = useCartStore((cart) => cart.templeId)
  const lines = useCartStore((cart) => cart.lines)
  const removeOrderedLines = useCartStore((cart) => cart.removeOrderedLines)
  const placedOrder = useLastOrderStore((lastOrder) => lastOrder.placedOrder)
  const setPlacedOrder = useLastOrderStore((lastOrder) => lastOrder.setPlacedOrder)
  const clearPlacedOrder = useLastOrderStore((lastOrder) => lastOrder.clearPlacedOrder)
  const templesQuery = useQuery({ queryKey: ['temples'], queryFn: getTemples })
  const orderInFlightRef = useRef(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const placeOrderMutation = useMutation({
    mutationKey: CREATE_ORDER_MUTATION_KEY,
    mutationFn: createOrder,
    retry: 0,
    onSuccess: (order, request) => {
      setPlacedOrder(order)
      removeOrderedLines(request.templeId, request.lines)
    },
    onSettled: () => {
      orderInFlightRef.current = false
    },
  })
  const ordersSending = useIsMutating({ mutationKey: CREATE_ORDER_MUTATION_KEY })
  const isPlacingOrder = placeOrderMutation.isPending || ordersSending > 0
  const templeNameFor = (id: string | null) =>
    templesQuery.data?.find((temple) => temple.id === id)?.name
  const cartHasLines = templeId !== null && lines.length > 0
  const templesFailed = templesQuery.isError && !templesQuery.isFetching

  function placeOrder(values: OrderFormValues) {
    if (
      orderInFlightRef.current ||
      ordersSending > 0 ||
      templeId === null ||
      lines.length === 0
    ) {
      return
    }
    orderInFlightRef.current = true
    placeOrderMutation.mutate(toCreateOrderRequest({ templeId, lines }, values))
  }

  function focusHeadingAndRetry() {
    headingRef.current?.focus()
    void templesQuery.refetch()
  }

  function renderTempleNameState(): ReactNode {
    if (!cartHasLines || templesQuery.data) {
      return null
    }
    return templesFailed ? (
      <QueryError
        message="Could not load the temple name."
        onRetry={focusHeadingAndRetry}
      />
    ) : (
      <LoadingMessage message="Loading the temple name…" />
    )
  }

  if (placedOrder) {
    return (
      <section className="flex flex-col gap-6">
        <PageHeading ref={headingRef}>Checkout</PageHeading>
        <OrderConfirmation
          order={placedOrder}
          templeName={templeNameFor(placedOrder.templeId)}
          onBookAnotherOffering={clearPlacedOrder}
        />
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeading ref={headingRef}>Checkout</PageHeading>
      {renderTempleNameState()}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Cart templeName={templeNameFor(templeId)} isLocked={isPlacingOrder} />
        {cartHasLines && (
          <section aria-labelledby="devotee-details-heading" className="flex min-w-0 flex-col gap-4">
            <h2 id="devotee-details-heading" className="text-xl font-semibold">
              Devotee details
            </h2>
            <OrderForm
              onSubmit={placeOrder}
              isPlacingOrder={isPlacingOrder}
              placeOrderError={placeOrderMutation.error}
            />
          </section>
        )}
      </div>
    </section>
  )
}

export default CheckoutPage
