import { screen, within } from '@testing-library/react'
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
    expect(screen.getByRole('button', { name: 'Decrease quantity of Archana' })).toBeDisabled()

    const pushpanjaliQuantity = screen.getByLabelText('Quantity of Pushpanjali')
    await user.clear(pushpanjaliQuantity)
    await user.type(pushpanjaliQuantity, '5')
    expect(screen.getByRole('status', { name: 'Cart total' })).toHaveTextContent('₹200')

    await user.clear(pushpanjaliQuantity)
    await user.type(pushpanjaliQuantity, '40')
    await user.tab()
    expect(pushpanjaliQuantity).toHaveValue(10)
    expect(screen.getByRole('button', { name: 'Increase quantity of Pushpanjali' })).toBeDisabled()

    await user.clear(pushpanjaliQuantity)
    await user.type(pushpanjaliQuantity, '0')
    await user.tab()
    expect(pushpanjaliQuantity).toHaveValue(1)
    expect(cartLine('Pushpanjali')).toBeDefined()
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
})
