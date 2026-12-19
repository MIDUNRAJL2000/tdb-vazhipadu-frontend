import type { Offering } from '../api/types'
import {
  CART_STORAGE_KEY,
  MAX_LINE_QUANTITY,
  cartItemCount,
  cartTotal,
  emptyCart,
  useCartStore,
} from './cartStore'

const pushpanjali: Offering = {
  id: 'sabarimala-1',
  templeId: 'sabarimala',
  name: 'Pushpanjali',
  price: 30,
  active: true,
}
const archana: Offering = {
  id: 'sabarimala-2',
  templeId: 'sabarimala',
  name: 'Archana',
  price: 50,
  active: true,
}
const ganapathiHomam: Offering = {
  id: 'sabarimala-4',
  templeId: 'sabarimala',
  name: 'Ganapathi Homam',
  price: 300,
  active: true,
}
const padiPooja: Offering = {
  id: 'sabarimala-10',
  templeId: 'sabarimala',
  name: 'Padi Pooja',
  price: 137900,
  active: false,
}
const ettumanoorDhara: Offering = {
  id: 'ettumanoor-3',
  templeId: 'ettumanoor',
  name: 'Dhara',
  price: 150,
  active: true,
}

function cart() {
  return useCartStore.getState()
}

describe('cartStore', () => {
  it('totals 2 Pushpanjali at ₹30 and 1 Archana at ₹50 as ₹110', () => {
    cart().addOffering(pushpanjali)
    cart().addOffering(pushpanjali)
    cart().addOffering(archana)

    expect(cart().templeId).toBe('sabarimala')
    expect(cart().lines).toEqual([
      { offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 2 },
      { offeringId: 'sabarimala-2', name: 'Archana', unitPrice: 50, quantity: 1 },
    ])
    expect(cartTotal(cart().lines)).toBe(110)
    expect(cartItemCount(cart().lines)).toBe(3)
  })

  it('ignores inactive offerings', () => {
    cart().addOffering(padiPooja)

    expect(cart().lines).toEqual([])
    expect(cart().templeId).toBeNull()
  })

  it('keeps quantities between 1 and the maximum', () => {
    cart().addOffering(pushpanjali)

    cart().setQuantity(pushpanjali.id, 0)
    expect(cart().lines[0].quantity).toBe(1)

    cart().setQuantity(pushpanjali.id, 25)
    expect(cart().lines[0].quantity).toBe(MAX_LINE_QUANTITY)

    cart().addOffering(pushpanjali)
    expect(cart().lines[0].quantity).toBe(MAX_LINE_QUANTITY)

    cart().setQuantity(pushpanjali.id, 3.6)
    expect(cart().lines[0].quantity).toBe(4)
  })

  it('replaces the cart when an offering from another temple is added', () => {
    cart().addOffering(pushpanjali)

    cart().addOffering(ettumanoorDhara)

    expect(cart().templeId).toBe('ettumanoor')
    expect(cart().lines).toEqual([
      { offeringId: 'ettumanoor-3', name: 'Dhara', unitPrice: 150, quantity: 1 },
    ])
  })

  it('forgets the temple once the last line is removed', () => {
    cart().addOffering(pushpanjali)
    cart().addOffering(archana)

    cart().removeOffering(pushpanjali.id)
    expect(cart().lines.map((line) => line.name)).toEqual(['Archana'])
    expect(cart().templeId).toBe('sabarimala')

    cart().removeOffering(archana.id)
    expect(cart()).toMatchObject(emptyCart)
  })

  it('empties the cart and forgets the temple once every ordered line is removed', () => {
    cart().addOffering(pushpanjali)
    cart().addOffering(pushpanjali)
    cart().addOffering(archana)

    cart().removeOrderedLines('sabarimala', [
      { offeringId: pushpanjali.id, quantity: 2 },
      { offeringId: archana.id, quantity: 1 },
    ])

    expect(cart()).toMatchObject(emptyCart)
  })

  it('keeps lines and quantities added after the order was sent', () => {
    cart().addOffering(pushpanjali)
    cart().addOffering(pushpanjali)
    cart().addOffering(archana)
    const orderedLines = [
      { offeringId: pushpanjali.id, quantity: 2 },
      { offeringId: archana.id, quantity: 1 },
    ]
    cart().addOffering(pushpanjali)
    cart().addOffering(ganapathiHomam)

    cart().removeOrderedLines('sabarimala', orderedLines)

    expect(cart().templeId).toBe('sabarimala')
    expect(cart().lines).toEqual([
      { offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 1 },
      { offeringId: 'sabarimala-4', name: 'Ganapathi Homam', unitPrice: 300, quantity: 1 },
    ])
  })

  it('keeps a cart for another temple when an earlier order succeeds', () => {
    cart().addOffering(ettumanoorDhara)

    cart().removeOrderedLines('sabarimala', [{ offeringId: pushpanjali.id, quantity: 2 }])

    expect(cart().templeId).toBe('ettumanoor')
    expect(cart().lines).toEqual([
      { offeringId: 'ettumanoor-3', name: 'Dhara', unitPrice: 150, quantity: 1 },
    ])
  })

  it('saves the cart to localStorage and restores it on rehydration', async () => {
    cart().addOffering(pushpanjali)
    cart().addOffering(pushpanjali)
    cart().addOffering(archana)
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    expect(savedCart).not.toBeNull()

    useCartStore.setState(emptyCart)
    localStorage.setItem(CART_STORAGE_KEY, savedCart ?? '')
    await useCartStore.persist.rehydrate()

    expect(cart().templeId).toBe('sabarimala')
    expect(cart().lines).toHaveLength(2)
    expect(cartTotal(cart().lines)).toBe(110)
  })
})
