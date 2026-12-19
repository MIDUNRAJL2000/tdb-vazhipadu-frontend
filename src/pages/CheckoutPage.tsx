import { useQuery } from '@tanstack/react-query'
import { format, parse } from 'date-fns'
import { useState, type ReactNode } from 'react'
import { getTemples } from '../api/client'
import type { CreateOrderRequest } from '../api/types'
import Cart from '../components/Cart'
import LoadingMessage from '../components/LoadingMessage'
import OrderForm from '../components/OrderForm'
import QueryError from '../components/QueryError'
import { OFFERING_DATE_FORMAT, type OrderFormValues } from '../lib/orderFormSchema'
import { toCreateOrderRequest } from '../lib/toCreateOrderRequest'
import { useCartStore } from '../store/cartStore'

function describePreparedOrder(request: CreateOrderRequest): string {
  const offeringCount = request.lines.reduce((count, line) => count + line.quantity, 0)
  const offeringWord = offeringCount === 1 ? 'offering' : 'offerings'
  const offeringDay = format(
    parse(request.offeringDate, OFFERING_DATE_FORMAT, new Date()),
    'd MMMM yyyy',
  )
  return `Details checked for ${request.devoteeName}: ${offeringCount} ${offeringWord} on ${offeringDay}.`
}

function CheckoutPage() {
  const templeId = useCartStore((cart) => cart.templeId)
  const lines = useCartStore((cart) => cart.lines)
  const templesQuery = useQuery({ queryKey: ['temples'], queryFn: getTemples })
  const templeName = templesQuery.data?.find((temple) => temple.id === templeId)?.name
  const [preparedOrder, setPreparedOrder] = useState<CreateOrderRequest | null>(null)
  const cartHasLines = templeId !== null && lines.length > 0
  const templesFailed = templesQuery.isError && !templesQuery.isFetching

  function prepareOrder(values: OrderFormValues) {
    if (templeId === null || lines.length === 0) {
      return
    }
    setPreparedOrder(toCreateOrderRequest({ templeId, lines }, values))
  }

  function renderTempleNameState(): ReactNode {
    if (!cartHasLines || templesQuery.data) {
      return null
    }
    return templesFailed ? (
      <QueryError
        message="Could not load the temple name."
        onRetry={() => void templesQuery.refetch()}
      />
    ) : (
      <LoadingMessage message="Loading the temple name…" />
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      {renderTempleNameState()}
      <div className="grid gap-8 lg:grid-cols-2">
        <Cart templeName={templeName} />
        {cartHasLines && (
          <section aria-labelledby="devotee-details-heading" className="flex flex-col gap-4">
            <h2 id="devotee-details-heading" className="text-xl font-semibold">
              Devotee details
            </h2>
            <OrderForm onSubmit={prepareOrder} />
            <p role="status" className="text-stone-700">
              {preparedOrder ? describePreparedOrder(preparedOrder) : ''}
            </p>
          </section>
        )}
      </div>
    </section>
  )
}

export default CheckoutPage
