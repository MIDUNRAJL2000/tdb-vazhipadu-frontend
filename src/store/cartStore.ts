import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CreateOrderLine, Offering } from '../api/types'

export const CART_STORAGE_KEY = 'vazhipadu-cart'
export const MIN_LINE_QUANTITY = 1
export const MAX_LINE_QUANTITY = 10

export type CartLine = {
  offeringId: string
  name: string
  unitPrice: number
  quantity: number
}

type CartContents = {
  templeId: string | null
  lines: CartLine[]
}

type CartActions = {
  addOffering: (offering: Offering) => void
  setQuantity: (offeringId: string, quantity: number) => void
  removeOffering: (offeringId: string) => void
  removeOrderedLines: (templeId: string, orderedLines: CreateOrderLine[]) => void
}

type CartState = CartContents & CartActions

export const emptyCart: CartContents = { templeId: null, lines: [] }

function clampLineQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return MIN_LINE_QUANTITY
  }
  return Math.min(MAX_LINE_QUANTITY, Math.max(MIN_LINE_QUANTITY, Math.round(quantity)))
}

export function lineSubtotal(line: CartLine): number {
  return line.unitPrice * line.quantity
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + lineSubtotal(line), 0)
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((count, line) => count + line.quantity, 0)
}

function addOfferingToCart(cart: CartContents, offering: Offering): CartContents {
  if (!offering.active) {
    return cart
  }
  const linesForTemple = cart.templeId === offering.templeId ? cart.lines : []
  const existingLine = linesForTemple.find((line) => line.offeringId === offering.id)
  const lines = existingLine
    ? linesForTemple.map((line) =>
        line.offeringId === offering.id
          ? { ...line, quantity: clampLineQuantity(line.quantity + 1) }
          : line,
      )
    : [
        ...linesForTemple,
        { offeringId: offering.id, name: offering.name, unitPrice: offering.price, quantity: 1 },
      ]
  return { templeId: offering.templeId, lines }
}

function removeOfferingFromCart(cart: CartContents, offeringId: string): CartContents {
  const lines = cart.lines.filter((line) => line.offeringId !== offeringId)
  return lines.length === 0 ? emptyCart : { templeId: cart.templeId, lines }
}

function removeOrderedLinesFromCart(
  cart: CartContents,
  templeId: string,
  orderedLines: CreateOrderLine[],
): CartContents {
  if (cart.templeId !== templeId) {
    return cart
  }
  const lines = cart.lines.flatMap((line) => {
    const orderedQuantity = orderedLines
      .filter((orderedLine) => orderedLine.offeringId === line.offeringId)
      .reduce((total, orderedLine) => total + orderedLine.quantity, 0)
    const quantityLeft = line.quantity - orderedQuantity
    return quantityLeft > 0 ? [{ ...line, quantity: quantityLeft }] : []
  })
  return lines.length === 0 ? emptyCart : { templeId: cart.templeId, lines }
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      ...emptyCart,
      addOffering: (offering) => set((cart) => addOfferingToCart(cart, offering)),
      setQuantity: (offeringId, quantity) =>
        set((cart) => ({
          lines: cart.lines.map((line) =>
            line.offeringId === offeringId
              ? { ...line, quantity: clampLineQuantity(quantity) }
              : line,
          ),
        })),
      removeOffering: (offeringId) => set((cart) => removeOfferingFromCart(cart, offeringId)),
      removeOrderedLines: (templeId, orderedLines) =>
        set((cart) => removeOrderedLinesFromCart(cart, templeId, orderedLines)),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      partialize: ({ templeId, lines }): CartContents => ({ templeId, lines }),
    },
  ),
)
