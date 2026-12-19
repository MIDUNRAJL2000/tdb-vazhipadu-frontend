import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useCartStore } from '../store/cartStore'
import { renderWithProviders } from '../test/renderWithProviders'
import Cart from './Cart'

function fillCartWithPushpanjaliAndArchana() {
  useCartStore.setState({
    templeId: 'sabarimala',
    lines: [
      { offeringId: 'sabarimala-1', name: 'Pushpanjali', unitPrice: 30, quantity: 2 },
      { offeringId: 'sabarimala-2', name: 'Archana', unitPrice: 50, quantity: 1 },
    ],
  })
}

function cartLine(name: string) {
  return within(screen.getByRole('list', { name: 'Cart items' }))
    .getAllByRole('listitem')
    .find((item) => within(item).queryByRole('heading', { name }))
}

describe('Cart', () => {
  it('shows each line and a total of ₹110 for 2 Pushpanjali and 1 Archana', () => {
    fillCartWithPushpanjaliAndArchana()
    renderWithProviders(<Cart templeName="Sabarimala Sree Dharma Sastha Temple" />)

    expect(screen.getByText('Offerings at Sabarimala Sree Dharma Sastha Temple')).toBeInTheDocument()
    expect(cartLine('Pushpanjali')).toHaveTextContent('₹30 each')
    expect(cartLine('Pushpanjali')).toHaveTextContent('Subtotal ₹60')
    expect(cartLine('Archana')).toHaveTextContent('Subtotal ₹50')
    expect(screen.getByLabelText('Quantity of Pushpanjali')).toHaveValue(2)
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹110')
  })

  it('changes quantities with the buttons and the number input, within 1 to 10', async () => {
    const user = userEvent.setup()
    fillCartWithPushpanjaliAndArchana()
    renderWithProviders(<Cart />)

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Archana' }))
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(2)
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹160')

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Archana' }))
    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(screen.getByRole('button', { name: 'Decrease quantity of Archana' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    const pushpanjaliQuantity = screen.getByLabelText('Quantity of Pushpanjali')
    await user.clear(pushpanjaliQuantity)
    await user.type(pushpanjaliQuantity, '5')
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹200')

    await user.clear(pushpanjaliQuantity)
    await user.type(pushpanjaliQuantity, '40')
    await user.tab()
    expect(pushpanjaliQuantity).toHaveValue(10)
    expect(screen.getByRole('button', { name: 'Increase quantity of Pushpanjali' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await user.clear(pushpanjaliQuantity)
    await user.type(pushpanjaliQuantity, '0')
    await user.tab()
    expect(pushpanjaliQuantity).toHaveValue(1)
    expect(cartLine('Pushpanjali')).toBeDefined()
  })

  it('keeps focus on + when the keyboard raises a quantity to 10', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-2', name: 'Archana', unitPrice: 50, quantity: 8 }],
    })
    renderWithProviders(<Cart />)
    const increaseButton = screen.getByRole('button', { name: 'Increase quantity of Archana' })

    act(() => increaseButton.focus())
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(10)
    expect(increaseButton).toHaveFocus()
    expect(increaseButton).toBeEnabled()
    expect(increaseButton).toHaveAttribute('aria-disabled', 'true')

    await user.keyboard('{Enter}')

    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(10)
    expect(increaseButton).toHaveFocus()
  })

  it('keeps focus on − when the keyboard lowers a quantity to 1', async () => {
    const user = userEvent.setup()
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-2', name: 'Archana', unitPrice: 50, quantity: 3 }],
    })
    renderWithProviders(<Cart />)
    const decreaseButton = screen.getByRole('button', { name: 'Decrease quantity of Archana' })

    act(() => decreaseButton.focus())
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(decreaseButton).toHaveFocus()
    expect(decreaseButton).toBeEnabled()
    expect(decreaseButton).toHaveAttribute('aria-disabled', 'true')

    await user.keyboard('{Enter}')

    expect(screen.getByLabelText('Quantity of Archana')).toHaveValue(1)
    expect(decreaseButton).toHaveFocus()
  })

  it('removes lines and shows an empty message once the last one is gone', async () => {
    const user = userEvent.setup()
    fillCartWithPushpanjaliAndArchana()
    renderWithProviders(<Cart />)

    await user.click(screen.getByRole('button', { name: 'Remove Pushpanjali' }))

    expect(cartLine('Pushpanjali')).toBeUndefined()
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹50')
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Remove Archana' }))

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse offerings' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('status', { name: 'Cart total' })).not.toBeInTheDocument()
  })

  it('changes nothing and keeps focus on each control while the cart is locked', async () => {
    const user = userEvent.setup()
    fillCartWithPushpanjaliAndArchana()
    renderWithProviders(<Cart isLocked />)
    const pushpanjaliQuantity = screen.getByLabelText('Quantity of Pushpanjali')

    expect(
      screen.getByText('Your cart cannot be changed while the order is being placed.'),
    ).toBeInTheDocument()
    for (const name of [
      'Increase quantity of Pushpanjali',
      'Decrease quantity of Pushpanjali',
      'Remove Pushpanjali',
    ]) {
      const control = screen.getByRole('button', { name })
      expect(control).toHaveAttribute('aria-disabled', 'true')
      expect(control).toBeEnabled()
      await user.click(control)
      expect(control).toHaveFocus()
    }
    expect(pushpanjaliQuantity).toHaveAttribute('readonly')
    await user.type(pushpanjaliQuantity, '5')

    expect(pushpanjaliQuantity).toHaveValue(2)
    expect(useCartStore.getState().lines.map((line) => line.quantity)).toEqual([2, 1])
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹110')
  })

  it('lets a long unbroken offering name wrap in the heading and the quantity label', () => {
    const longName = 'Sahasranamarchanawithpushpanjaliandneyvilakkuforthewholefamily'
    useCartStore.setState({
      templeId: 'sabarimala',
      lines: [{ offeringId: 'sabarimala-1', name: longName, unitPrice: 30, quantity: 1 }],
    })
    renderWithProviders(<Cart />)

    expect(screen.getByLabelText(`Quantity of ${longName}`)).toBeInTheDocument()
    const quantityLabel = screen.getByText(`Quantity of ${longName}`)
    expect(quantityLabel).toHaveClass('wrap-anywhere')
    expect(quantityLabel.parentElement).toHaveClass('min-w-0')
    expect(screen.getByRole('heading', { name: longName })).toHaveClass('wrap-anywhere')
  })
})
