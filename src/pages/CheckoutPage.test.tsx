import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, startOfToday } from 'date-fns'
import { apiConfig, getOrders } from '../api/client'
import type { CreateOrderRequest } from '../api/types'
import App from '../App'
import { formatOfferingDay } from '../lib/formatOfferingDay'
import { formatOfferingDate } from '../lib/orderFormSchema'
import { CART_STORAGE_KEY, emptyCart, useCartStore } from '../store/cartStore'
import { renderWithProviders } from '../test/renderWithProviders'

const orderHold = vi.hoisted(() => {
  const releaseCallbacks: (() => void)[] = []
  return {
    isHolding: false,
    waitForRelease: () => new Promise<void>((resolve) => releaseCallbacks.push(resolve)),
    releaseHeldOrders: () => releaseCallbacks.splice(0).forEach((release) => release()),
  }
})

vi.mock('../api/client', async (importOriginal) => {
  const client = await importOriginal<typeof import('../api/client')>()
  return {
    ...client,
    createOrder: async (request: CreateOrderRequest) => {
      if (orderHold.isHolding) {
        await orderHold.waitForRelease()
      }
      return client.createOrder(request)
    },
  }
})

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
  orderHold.isHolding = false
})

afterEach(() => {
  orderHold.releaseHeldOrders()
})

async function addPushpanjaliTwiceAndArchanaOnce(user: ReturnType<typeof userEvent.setup>) {
  const list = await screen.findByRole('list', { name: 'Offerings' })
  await user.click(within(list).getByRole('button', { name: 'Add Pushpanjali to cart' }))
  await user.click(within(list).getByRole('button', { name: 'Add Pushpanjali to cart' }))
  await user.click(within(list).getByRole('button', { name: 'Add Archana to cart' }))
}

async function countOrders(): Promise<number> {
  return (await getOrders()).total
}

async function openCheckoutWithPushpanjaliTwiceAndArchanaOnce() {
  useCartStore.setState({
    templeId: 'sabarimala',
    lines: [
      { offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 2 },
      { offeringId: 'sabarimala-2', name: 'Archana', unitPrice: 50, quantity: 1 },
    ],
  })
  renderWithProviders(<App />, { route: '/checkout' })
  await screen.findByText('Offerings at Sabarimala Sree Dharma Sastha Temple')
}

async function fillDevoteeDetails(user: ReturnType<typeof userEvent.setup>, offeringDate: string) {
  await user.type(screen.getByLabelText('Devotee name'), 'Lakshmi Nair')
  await user.type(screen.getByLabelText('Phone number'), '98765 43210')
  await user.selectOptions(screen.getByLabelText('Nakshatra'), 'Rohini')
  await user.type(screen.getByLabelText('Offering date'), offeringDate)
}

async function placeHeldOrderAndLeaveCheckoutAndComeBack(
  user: ReturnType<typeof userEvent.setup>,
  offeringDate: string,
) {
  await fillDevoteeDetails(user, offeringDate)
  orderHold.isHolding = true
  await user.click(screen.getByRole('button', { name: 'Place order' }))
  await screen.findByRole('button', { name: 'Placing order…' })
  await user.click(screen.getByRole('link', { name: 'Offerings' }))
  await screen.findByRole('list', { name: 'Offerings' })
  await user.click(screen.getByRole('link', { name: 'Cart (3)' }))
  await screen.findByRole('heading', { name: 'Checkout' })
}

async function simulatePageRefresh() {
  const savedCart = localStorage.getItem(CART_STORAGE_KEY)
  useCartStore.setState(emptyCart)
  localStorage.setItem(CART_STORAGE_KEY, savedCart ?? '')
  await useCartStore.persist.rehydrate()
}

describe('CheckoutPage', () => {
  it('shows 2 Pushpanjali and 1 Archana with a total of ₹110 after adding them', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)

    await addPushpanjaliTwiceAndArchanaOnce(user)
    await user.click(screen.getByRole('link', { name: 'Cart (3)' }))

    expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart (3)' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(2)
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹110')
    expect(
      await screen.findByText('Offerings at Sabarimala Sree Dharma Sastha Temple'),
    ).toBeInTheDocument()
  })

  it('keeps the cart after the page is refreshed', async () => {
    const user = userEvent.setup()
    const firstVisit = renderWithProviders(<App />)
    await addPushpanjaliTwiceAndArchanaOnce(user)
    firstVisit.unmount()

    await simulatePageRefresh()
    renderWithProviders(<App />, { route: '/checkout' })

    expect(screen.getByRole('link', { name: 'Cart (3)' })).toBeInTheDocument()
    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(2)
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹110')
  })

  it('shows a loading message until the temple name arrives', async () => {
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 1 }],
    })
    renderWithProviders(<App />, { route: '/checkout' })

    expect(screen.getByText('Loading the temple name…')).toHaveAttribute('role', 'status')
    expect(
      await screen.findByText('Offerings at Sabarimala Sree Dharma Sastha Temple'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Loading the temple name…')).not.toBeInTheDocument()
  })

  it('shows an error when the temple name fails to load and recovers on try again', async () => {
    const user = userEvent.setup()
    apiConfig.failureRate = 1
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 1 }],
    })
    renderWithProviders(<App />, { route: '/checkout' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the temple name.')
    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(1)

    apiConfig.failureRate = 0
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByText('Offerings at Sabarimala Sree Dharma Sastha Temple'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Checkout' })).toHaveFocus()
  })

  it('shows an empty cart message and no order form when the cart is empty', () => {
    renderWithProviders(<App />, { route: '/checkout' })

    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Devotee details' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Place order' })).not.toBeInTheDocument()
  })

  it('places the order, shows the confirmation with its number and total, and empties the cart', async () => {
    const user = userEvent.setup()
    const ordersBefore = await countOrders()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()
    const offeringDate = formatOfferingDate(addDays(startOfToday(), 7))

    await fillDevoteeDetails(user, offeringDate)
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    const heading = await screen.findByRole('heading', { name: 'Order placed' })
    expect(heading).toHaveFocus()
    const confirmation = screen.getByRole('region', { name: 'Order placed' })
    expect(confirmation).toHaveTextContent(/Order number\s*ORD-\d+/)
    expect(confirmation).toHaveTextContent(`Offering date${formatOfferingDay(offeringDate)}`)
    expect(confirmation).toHaveTextContent('Total₹110')
    expect(confirmation).toHaveTextContent(
      'Thank you, Lakshmi Nair. Your offerings are booked at Sabarimala Sree Dharma Sastha Temple.',
    )
    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
    expect(useCartStore.getState().lines).toEqual([])
    expect(screen.queryByRole('form', { name: 'Devotee details' })).not.toBeInTheDocument()
    expect(await countOrders()).toBe(ordersBefore + 1)

    await user.click(screen.getByRole('link', { name: 'Book another offering' }))
    expect(await screen.findByRole('list', { name: 'Offerings' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Cart (0)' }))
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  })

  it('creates one order when Place order is double clicked', async () => {
    const user = userEvent.setup()
    const ordersBefore = await countOrders()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()

    await fillDevoteeDetails(user, formatOfferingDate(addDays(startOfToday(), 7)))
    await user.dblClick(screen.getByRole('button', { name: 'Place order' }))

    await screen.findByRole('heading', { name: 'Order placed' })
    expect(await countOrders()).toBe(ordersBefore + 1)
  })

  it('creates one order when two submits land in the same tick', async () => {
    const user = userEvent.setup()
    const ordersBefore = await countOrders()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()

    await fillDevoteeDetails(user, formatOfferingDate(addDays(startOfToday(), 7)))
    const placeOrderButton = screen.getByRole('button', { name: 'Place order' })
    fireEvent.click(placeOrderButton)
    fireEvent.click(placeOrderButton)

    await screen.findByRole('heading', { name: 'Order placed' })
    expect(await countOrders()).toBe(ordersBefore + 1)
  })

  it('keeps the cart and details after a failed order and places it on retry', async () => {
    const user = userEvent.setup()
    const ordersBefore = await countOrders()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()
    const offeringDate = formatOfferingDate(addDays(startOfToday(), 7))
    await fillDevoteeDetails(user, offeringDate)

    apiConfig.failureRate = 1
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Your order was not placed.')
    expect(alert).toHaveTextContent('Network error. Please try again.')
    const placeOrderButton = screen.getByRole('button', { name: 'Place order' })
    expect(placeOrderButton).toHaveFocus()
    expect(placeOrderButton).toHaveAttribute('aria-disabled', 'false')
    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(2)
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹110')
    expect(screen.getByLabelText('Devotee name')).toHaveValue('Lakshmi Nair')
    expect(screen.getByLabelText('Phone number')).toHaveValue('98765 43210')
    expect(screen.getByLabelText('Nakshatra')).toHaveValue('Rohini')
    expect(screen.getByLabelText('Offering date')).toHaveValue(offeringDate)

    apiConfig.failureRate = 0
    expect(await countOrders()).toBe(ordersBefore)
    await user.click(placeOrderButton)

    const confirmation = await screen.findByRole('region', { name: 'Order placed' })
    expect(confirmation).toHaveTextContent(/Order number\s*ORD-\d+/)
    expect(confirmation).toHaveTextContent('Total₹110')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(await countOrders()).toBe(ordersBefore + 1)
  })

  it('creates one order when the devotee leaves checkout and comes back while it is sending', async () => {
    const user = userEvent.setup()
    const ordersBefore = await countOrders()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()
    const offeringDate = formatOfferingDate(addDays(startOfToday(), 7))

    await placeHeldOrderAndLeaveCheckoutAndComeBack(user, offeringDate)
    const placingButton = screen.getByRole('button', { name: 'Placing order…' })
    await fillDevoteeDetails(user, offeringDate)
    await user.click(placingButton)
    orderHold.releaseHeldOrders()

    expect(await screen.findByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
    expect(await countOrders()).toBe(ordersBefore + 1)
  })

  it('shows the confirmation when the order finishes after the devotee left checkout and came back', async () => {
    const user = userEvent.setup()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()

    const offeringDate = formatOfferingDate(addDays(startOfToday(), 7))

    await placeHeldOrderAndLeaveCheckoutAndComeBack(user, offeringDate)
    orderHold.releaseHeldOrders()

    const heading = await screen.findByRole('heading', { name: 'Order placed' })
    expect(heading).toHaveFocus()
    const confirmation = screen.getByRole('region', { name: 'Order placed' })
    expect(confirmation).toHaveTextContent(/Order number\s*ORD-\d+/)
    expect(confirmation).toHaveTextContent('Total₹110')
    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
  })

  it('keeps an offering added while the order was sending and shows it after the confirmation', async () => {
    const user = userEvent.setup()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()
    await fillDevoteeDetails(user, formatOfferingDate(addDays(startOfToday(), 7)))

    orderHold.isHolding = true
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await user.click(await screen.findByRole('link', { name: 'Offerings' }))
    const offerings = await screen.findByRole('list', { name: 'Offerings' })
    await user.click(within(offerings).getByRole('button', { name: 'Add Neyyabhishekam to cart' }))
    orderHold.releaseHeldOrders()
    await user.click(await screen.findByRole('link', { name: 'Cart (1)' }))

    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Book another offering' }))
    await user.click(await screen.findByRole('link', { name: 'Cart (1)' }))

    expect(screen.queryByRole('heading', { name: 'Order placed' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Quantity of Neyyabhishekam')).toHaveValue(1)
    expect(screen.getByRole('button', { name: 'Place order' })).toBeInTheDocument()
  })

  it('shows the new cart instead of the last confirmation once another offering is added', async () => {
    const user = userEvent.setup()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()
    await fillDevoteeDetails(user, formatOfferingDate(addDays(startOfToday(), 7)))
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await screen.findByRole('heading', { name: 'Order placed' })

    await user.click(screen.getByRole('link', { name: 'Offerings' }))
    const offerings = await screen.findByRole('list', { name: 'Offerings' })
    await user.click(within(offerings).getByRole('button', { name: 'Add Archana to cart' }))
    await user.click(screen.getByRole('link', { name: 'Cart (1)' }))

    expect(screen.queryByRole('heading', { name: 'Order placed' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
  })

  it('locks the cart while the order is sending so the details survive a failure', async () => {
    const user = userEvent.setup()
    await openCheckoutWithPushpanjaliTwiceAndArchanaOnce()
    const offeringDate = formatOfferingDate(addDays(startOfToday(), 7))
    await fillDevoteeDetails(user, offeringDate)

    orderHold.isHolding = true
    apiConfig.failureRate = 1
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await screen.findByRole('button', { name: 'Placing order…' })
    await user.click(screen.getByRole('button', { name: 'Remove Pushpanjali' }))
    await user.click(screen.getByRole('button', { name: 'Remove Archana' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Archana' }))
    await user.type(screen.getByLabelText('Quantity of Pushpanjali'), '5')

    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(2)
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(screen.getByRole('form', { name: 'Devotee details' })).toBeInTheDocument()

    orderHold.releaseHeldOrders()

    expect(await screen.findByRole('alert')).toHaveTextContent('Your order was not placed.')
    expect(screen.getByRole('button', { name: 'Place order' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Remove Archana' })).toHaveAttribute(
      'aria-disabled',
      'false',
    )
    expect(screen.getByLabelText('Quantity of Pushpanjali')).not.toHaveAttribute('readonly')
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹110')
    expect(screen.getByLabelText('Devotee name')).toHaveValue('Lakshmi Nair')
    expect(screen.getByLabelText('Offering date')).toHaveValue(offeringDate)
  })
})
