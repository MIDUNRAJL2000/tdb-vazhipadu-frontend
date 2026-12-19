import { focusManager } from '@tanstack/react-query'
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useNavigate } from 'react-router'
import { apiConfig } from '../api/client'
import { useCartStore } from '../store/cartStore'
import { renderWithProviders } from '../test/renderWithProviders'
import OfferingsPage from './OfferingsPage'

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
})

afterEach(() => {
  focusManager.setFocused(undefined)
})

function GoBackButton() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => void navigate(-1)}>
      Go back
    </button>
  )
}

async function findOfferingList() {
  return screen.findByRole('list', { name: 'Offerings' })
}

describe('OfferingsPage', () => {
  it('lists the offerings of the first temple with their prices', async () => {
    renderWithProviders(<OfferingsPage />)

    const list = await findOfferingList()

    expect(screen.getByLabelText('Temple')).toHaveDisplayValue(/Sabarimala/)
    expect(within(list).getByRole('article', { name: 'Pushpanjali' })).toHaveTextContent('₹30')
    expect(within(list).getByRole('article', { name: 'Archana' })).toHaveTextContent('₹50')
  })

  it('shows Pushpanjali and hides offerings that do not match when typing "push"', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await findOfferingList()

    await user.type(screen.getByLabelText('Search offerings'), 'push')

    const list = await findOfferingList()
    expect(within(list).getByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()
    expect(within(list).queryByRole('heading', { name: 'Archana' })).not.toBeInTheDocument()
    expect(within(list).queryByRole('heading', { name: 'Neyyabhishekam' })).not.toBeInTheDocument()
  })

  it('keeps the caret in place when editing the middle of the search text', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />, { route: '/?q=pshpa' })
    await screen.findByLabelText('Search offerings')

    await user.type(screen.getByLabelText('Search offerings'), 'uX', {
      initialSelectionStart: 1,
      initialSelectionEnd: 1,
    })

    expect(screen.getByLabelText('Search offerings')).toHaveValue('puXshpa')
  })

  it('matches the search ignoring case and surrounding spaces', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await findOfferingList()

    await user.type(screen.getByLabelText('Search offerings'), '  ARCH  ')

    const list = await findOfferingList()
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
    expect(within(list).getByRole('heading', { name: 'Archana' })).toBeInTheDocument()
  })

  it('shows an empty state with a way to clear the search when nothing matches', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await findOfferingList()

    await user.type(screen.getByLabelText('Search offerings'), 'zzz')

    expect(screen.getByRole('status')).toHaveTextContent('No offerings match "zzz"')
    expect(screen.queryByRole('list', { name: 'Offerings' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(screen.getByLabelText('Search offerings')).toHaveValue('')
    expect(within(await findOfferingList()).getByRole('heading', { name: 'Archana' })).toBeInTheDocument()
  })

  it('moves focus to the search box when Clear search is pressed and disappears', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await findOfferingList()

    await user.type(screen.getByLabelText('Search offerings'), 'zzz')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Clear search' })).toHaveFocus()

    await user.keyboard('{Enter}')

    await findOfferingList()
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Search offerings')).toHaveFocus()
  })

  it('announces the result count in one status line that stays mounted while typing', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    const list = await findOfferingList()
    const offeringCount = within(list).getAllByRole('listitem').length
    const resultStatus = screen.getByRole('status')
    expect(resultStatus).toHaveTextContent(`${offeringCount} offerings`)

    await user.type(screen.getByLabelText('Search offerings'), 'push')

    expect(screen.getByRole('status')).toBe(resultStatus)
    expect(resultStatus).toHaveTextContent(`2 of ${offeringCount} offerings match "push"`)

    await user.type(screen.getByLabelText('Search offerings'), 'zzz')

    expect(screen.getByRole('status')).toBe(resultStatus)
    expect(resultStatus).toHaveTextContent('No offerings match "pushzzz"')
  })

  it('marks inactive offerings as not available for booking', async () => {
    renderWithProviders(<OfferingsPage />)
    const list = await findOfferingList()

    expect(within(list).getByRole('article', { name: 'Padi Pooja' })).toHaveTextContent(
      'Not available for booking',
    )
    expect(within(list).getByRole('article', { name: 'Pushpanjali' })).not.toHaveTextContent(
      'Not available for booking',
    )
  })

  it('reads the temple and search text from the URL and keeps the search when the temple changes', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />, { route: '/?temple=ettumanoor&q=homam' })

    const ettumanoorList = await findOfferingList()
    expect(screen.getByLabelText('Temple')).toHaveDisplayValue(/Ettumanoor/)
    expect(screen.getByLabelText('Search offerings')).toHaveValue('homam')
    expect(within(ettumanoorList).getByRole('heading', { name: 'Mrityunjaya Homam' })).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Temple'), 'sabarimala')

    expect(screen.getByLabelText('Search offerings')).toHaveValue('homam')
    const sabarimalaList = await findOfferingList()
    expect(within(sabarimalaList).getByRole('heading', { name: 'Ganapathi Homam' })).toBeInTheDocument()
    expect(within(sabarimalaList).queryByRole('heading', { name: 'Mrityunjaya Homam' })).not.toBeInTheDocument()
  })

  it('restores the temple and search text from the URL when going back', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <>
        <OfferingsPage />
        <GoBackButton />
      </>,
    )
    await findOfferingList()

    await user.type(screen.getByLabelText('Search offerings'), 'push')
    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')
    await user.clear(screen.getByLabelText('Search offerings'))
    await user.type(screen.getByLabelText('Search offerings'), 'homam')
    expect(screen.getByLabelText('Search offerings')).toHaveValue('homam')

    await user.click(screen.getByRole('button', { name: 'Go back' }))

    expect(screen.getByLabelText('Temple')).toHaveDisplayValue(/Sabarimala/)
    expect(screen.getByLabelText('Search offerings')).toHaveValue('push')
    const list = await findOfferingList()
    expect(within(list).getByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()
  })

  it('falls back to the first temple when the URL names an unknown temple', async () => {
    renderWithProviders(<OfferingsPage />, { route: '/?temple=unknown' })

    await findOfferingList()

    expect(screen.getByLabelText('Temple')).toHaveDisplayValue(/Sabarimala/)
  })

  it('shows a loading message while the offerings load', async () => {
    renderWithProviders(<OfferingsPage />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading temples…')
    expect(await screen.findByText('Loading offerings…')).toHaveAttribute('role', 'status')
    await findOfferingList()
  })

  it('shows an error when the temples fail to load and recovers on try again', async () => {
    const user = userEvent.setup()
    apiConfig.failureRate = 1
    renderWithProviders(<OfferingsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load temples.')

    apiConfig.failureRate = 0
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    const list = await findOfferingList()
    expect(within(list).getByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Offerings' })).toHaveFocus()
  })

  it('keeps the loaded offerings on screen when a background refresh fails', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await findOfferingList()

    apiConfig.failureRate = 1
    act(() => {
      focusManager.setFocused(false)
      focusManager.setFocused(true)
    })

    expect(await screen.findByText('Could not refresh offerings.')).toBeInTheDocument()
    expect(await screen.findByText('Could not refresh temples.')).toBeInTheDocument()
    expect(screen.getByLabelText('Temple')).toHaveDisplayValue(/Sabarimala/)
    const staleList = screen.getByRole('list', { name: 'Offerings' })
    expect(within(staleList).getByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()

    apiConfig.failureRate = 0
    const [offeringsAlert] = screen
      .getAllByRole('alert')
      .filter((alert) => within(alert).queryByText('Could not refresh offerings.'))
    await user.click(within(offeringsAlert).getByRole('button', { name: 'Try again' }))

    await waitFor(() => {
      expect(screen.queryByText('Could not refresh offerings.')).not.toBeInTheDocument()
    })
    expect(within(await findOfferingList()).getByRole('heading', { name: 'Pushpanjali' })).toBeInTheDocument()
  })

  it('shows an error when the offerings fail to load and recovers on try again', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await findOfferingList()

    apiConfig.failureRate = 1
    await user.selectOptions(screen.getByLabelText('Temple'), 'aranmula')

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load offerings.')

    apiConfig.failureRate = 0
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    const list = await findOfferingList()
    expect(within(list).getByRole('heading', { name: 'Palpayasam' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Offerings' })).toHaveFocus()
  })

  it('adds active offerings to the cart and offers no add button for inactive ones', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    const list = await findOfferingList()

    expect(
      within(within(list).getByRole('article', { name: 'Padi Pooja' })).queryByRole('button'),
    ).not.toBeInTheDocument()

    await user.click(within(list).getByRole('button', { name: 'Add Pushpanjali to cart' }))
    await user.click(within(list).getByRole('button', { name: 'Add Pushpanjali to cart' }))
    await user.click(within(list).getByRole('button', { name: 'Add Archana to cart' }))

    expect(within(list).getByRole('article', { name: 'Pushpanjali' })).toHaveTextContent('2 in cart')
    expect(within(list).getByRole('article', { name: 'Archana' })).toHaveTextContent('1 in cart')
    expect(useCartStore.getState().lines.map(({ name, quantity }) => [name, quantity])).toEqual([
      ['Pushpanjali', 2],
      ['Archana', 1],
    ])
  })

  it('asks before replacing a cart that holds offerings from another temple', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OfferingsPage />)
    await user.click(
      within(await findOfferingList()).getByRole('button', { name: 'Add Pushpanjali to cart' }),
    )

    await user.selectOptions(screen.getByLabelText('Temple'), 'ettumanoor')
    const ettumanoorList = await screen.findByRole('list', { name: 'Offerings' })
    await within(ettumanoorList).findByRole('heading', { name: 'Dhara' })
    const addDhara = within(ettumanoorList).getByRole('button', { name: 'Add Dhara to cart' })
    await user.click(addDhara)

    const prompt = screen.getByRole('alertdialog', { name: 'Replace your cart?' })
    expect(prompt).toHaveAccessibleDescription(/Sabarimala Sree Dharma Sastha Temple/)
    expect(within(prompt).getByRole('button', { name: 'Replace cart' })).toHaveFocus()

    await user.click(within(prompt).getByRole('button', { name: 'Keep current cart' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(addDhara).toHaveFocus()
    expect(useCartStore.getState().templeId).toBe('sabarimala')

    await user.click(addDhara)
    await user.click(screen.getByRole('button', { name: 'Replace cart' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(addDhara).toHaveFocus()
    expect(useCartStore.getState().templeId).toBe('ettumanoor')
    expect(useCartStore.getState().lines.map((line) => line.name)).toEqual(['Dhara'])
  })

  it('keeps the current cart when the replace prompt is dismissed with Escape', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      templeId: 'ettumanoor',
      lines: [{ offeringId: 'ettumanoor-3', name: 'Dhara', unitPrice: 150, quantity: 1 }],
    })
    renderWithProviders(<OfferingsPage />)

    const addArchana = within(await findOfferingList()).getByRole('button', {
      name: 'Add Archana to cart',
    })
    await user.click(addArchana)
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(addArchana).toHaveFocus()
    expect(useCartStore.getState().lines.map((line) => line.name)).toEqual(['Dhara'])
  })

  it('keeps focus on the temple select when changing the temple closes the replace prompt', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      templeId: 'ettumanoor',
      lines: [{ offeringId: 'ettumanoor-3', name: 'Dhara', unitPrice: 150, quantity: 1 }],
    })
    renderWithProviders(<OfferingsPage />)

    await user.click(
      within(await findOfferingList()).getByRole('button', { name: 'Add Archana to cart' }),
    )
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()

    await user.click(screen.getByLabelText('Temple'))
    await user.selectOptions(screen.getByLabelText('Temple'), 'aranmula')

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    await within(await findOfferingList()).findByRole('heading', { name: 'Palpayasam' })
    expect(screen.getByLabelText('Temple')).toHaveFocus()
  })

  it('keeps the add button focusable and explains why it does nothing at 10 in the cart', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 9 }],
    })
    renderWithProviders(<OfferingsPage />)
    const addPushpanjali = within(await findOfferingList()).getByRole('button', {
      name: 'Add Pushpanjali to cart',
    })
    expect(addPushpanjali).toHaveAttribute('aria-disabled', 'false')

    act(() => addPushpanjali.focus())
    await user.keyboard('{Enter}')

    expect(addPushpanjali).toHaveFocus()
    expect(addPushpanjali).toBeEnabled()
    expect(addPushpanjali).toHaveAttribute('aria-disabled', 'true')
    expect(addPushpanjali).toHaveAccessibleDescription('10 in cart (maximum)')

    await user.keyboard('{Enter}')

    expect(addPushpanjali).toHaveFocus()
    expect(useCartStore.getState().lines[0].quantity).toBe(10)
  })
})
