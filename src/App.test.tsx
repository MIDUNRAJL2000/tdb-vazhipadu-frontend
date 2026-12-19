import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, startOfToday } from 'date-fns'
import { apiConfig } from './api/client'
import App from './App'
import { formatOfferingDate } from './lib/orderFormSchema'
import { renderWithProviders } from './test/renderWithProviders'

type User = ReturnType<typeof userEvent.setup>

const MAX_TAB_PRESSES = 30

async function tabUntilFocused(user: User, element: HTMLElement, shift = false) {
  for (let presses = 0; presses < MAX_TAB_PRESSES && document.activeElement !== element; presses += 1) {
    await user.tab({ shift })
  }
  expect(element).toHaveFocus()
}

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
})

describe('App', () => {
  it('shows the offerings page first and navigates to orders', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)

    expect(screen.getByRole('heading', { name: 'Offerings' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Orders' }))

    expect(screen.getByRole('heading', { name: 'Orders' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
  })

  it('offers a skip link first that moves focus past the header to the main content', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)
    await screen.findByLabelText('Temple')

    await user.tab()
    const skipLink = screen.getByRole('link', { name: 'Skip to main content' })
    expect(skipLink).toHaveFocus()
    expect(skipLink).toHaveClass('focus:not-sr-only', 'focus:min-h-11', 'focus:px-4', 'focus:py-3')

    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()

    await user.tab()
    expect(screen.getByLabelText('Temple')).toHaveFocus()
  })

  it('books Pushpanjali from search to confirmation with the keyboard alone', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />)
    const templeSelect = await screen.findByLabelText('Temple')

    await user.tab()
    await user.keyboard('{Enter}')
    await user.tab()
    expect(templeSelect).toHaveFocus()
    await user.selectOptions(templeSelect, 'Ettumanoor Mahadeva Temple, Kottayam')
    expect(templeSelect).toHaveFocus()

    await user.tab()
    const searchBox = screen.getByLabelText('Search offerings')
    expect(searchBox).toHaveFocus()
    await user.keyboard('push')

    const offerings = await screen.findByRole('list', { name: 'Offerings' })
    expect(within(offerings).getAllByRole('listitem')).toHaveLength(1)
    await user.tab()
    expect(within(offerings).getByRole('button', { name: 'Add Pushpanjali to cart' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(within(offerings).getByText('1 in cart')).toBeInTheDocument()

    await tabUntilFocused(user, screen.getByRole('link', { name: 'Cart (1)' }), true)
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹30')

    await tabUntilFocused(user, screen.getByLabelText('Devotee name'))
    await user.keyboard('Lakshmi Nair')
    await user.tab()
    expect(screen.getByLabelText('Phone number')).toHaveFocus()
    await user.keyboard('9876543210')
    await user.tab()
    const nakshatraSelect = screen.getByLabelText('Nakshatra')
    expect(nakshatraSelect).toHaveFocus()
    await user.selectOptions(nakshatraSelect, 'Rohini')
    await user.tab()
    expect(screen.getByLabelText('Offering date')).toHaveFocus()
    await user.keyboard(formatOfferingDate(addDays(startOfToday(), 2)))
    await user.tab()
    expect(screen.getByRole('button', { name: 'Place order' })).toHaveFocus()
    await user.keyboard('{Enter}')

    const confirmationHeading = await screen.findByRole('heading', { name: 'Order placed' })
    expect(confirmationHeading).toHaveFocus()
    expect(screen.getByText('Thank you, Lakshmi Nair.', { exact: false })).toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Booked offerings' })).getByText('Pushpanjali × 1')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
  })
})
