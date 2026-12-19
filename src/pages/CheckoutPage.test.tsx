import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, format, startOfToday } from 'date-fns'
import { apiConfig } from '../api/client'
import App from '../App'
import { formatOfferingDate } from '../lib/orderFormSchema'
import { CART_STORAGE_KEY, emptyCart, useCartStore } from '../store/cartStore'
import { renderWithProviders } from '../test/renderWithProviders'

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
})

async function addPushpanjaliTwiceAndArchanaOnce(user: ReturnType<typeof userEvent.setup>) {
  const list = await screen.findByRole('list', { name: 'Offerings' })
  await user.click(within(list).getByRole('button', { name: 'Add Pushpanjali to cart' }))
  await user.click(within(list).getByRole('button', { name: 'Add Pushpanjali to cart' }))
  await user.click(within(list).getByRole('button', { name: 'Add Archana to cart' }))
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
  })

  it('shows an empty cart message and no order form when the cart is empty', () => {
    renderWithProviders(<App />, { route: '/checkout' })

    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Devotee details' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Place order' })).not.toBeInTheDocument()
  })

  it('turns valid details into an order request for the cart temple', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 2 }],
    })
    renderWithProviders(<App />, { route: '/checkout' })
    const offeringDay = addDays(startOfToday(), 7)

    await user.type(screen.getByLabelText('Devotee name'), 'Lakshmi Nair')
    await user.type(screen.getByLabelText('Phone number'), '98765 43210')
    await user.selectOptions(screen.getByLabelText('Nakshatra'), 'Rohini')
    await user.type(screen.getByLabelText('Offering date'), formatOfferingDate(offeringDay))
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    await waitFor(() => {
      expect(screen.getByText(/^Details checked/)).toHaveTextContent(
        `Details checked for Lakshmi Nair: 2 offerings on ${format(offeringDay, 'd MMMM yyyy')}.`,
      )
    })
    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(2)
  })
})
