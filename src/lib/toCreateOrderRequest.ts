import type { CreateOrderRequest } from '../api/types'
import type { CartLine } from '../store/cartStore'
import type { OrderFormValues } from './orderFormSchema'

export type CartForOrder = {
  templeId: string
  lines: CartLine[]
}

export function toCreateOrderRequest(
  cart: CartForOrder,
  values: OrderFormValues,
): CreateOrderRequest {
  return {
    templeId: cart.templeId,
    devoteeName: values.devoteeName,
    phone: values.phone,
    nakshatra: values.nakshatra,
    offeringDate: values.offeringDate,
    lines: cart.lines.map(({ offeringId, quantity }) => ({ offeringId, quantity })),
  }
}
