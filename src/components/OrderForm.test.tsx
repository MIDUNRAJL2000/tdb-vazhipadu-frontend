import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addDays, startOfToday } from 'date-fns'
import { formatOfferingDate } from '../lib/orderFormSchema'
import OrderForm from './OrderForm'

const fieldMessages = [
  ['Devotee name', 'Enter the devotee name'],
  ['Phone number', 'Enter a mobile number'],
  ['Nakshatra', 'Select a nakshatra'],
  ['Offering date', 'Choose the date of the offering'],
] as const

async function fillValidDetails(user: ReturnType<typeof userEvent.setup>, offeringDate: string) {
  await user.type(screen.getByLabelText('Devotee name'), '  Lakshmi Nair ')
  await user.type(screen.getByLabelText('Phone number'), '+91 98765 43210')
  await user.selectOptions(screen.getByLabelText('Nakshatra'), 'Rohini')
  await user.type(screen.getByLabelText('Offering date'), offeringDate)
}

describe('OrderForm', () => {
  it('shows a message next to each invalid field after submitting an empty form', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<OrderForm onSubmit={handleSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    const alerts = await screen.findAllByRole('alert')
    expect(alerts).toHaveLength(fieldMessages.length)
    const alertIds = alerts.map((alert) => alert.id)
    for (const [label, message] of fieldMessages) {
      const field = screen.getByLabelText(label)
      expect(field).toHaveAttribute('aria-invalid', 'true')
      expect(alertIds).toContain(field.getAttribute('aria-describedby'))
      expect(field).toHaveAccessibleDescription(message)
    }
    expect(screen.getByLabelText('Devotee name')).toHaveFocus()
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('offers the 27 nakshatras after an empty first option', () => {
    render(<OrderForm onSubmit={vi.fn()} />)

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(28)
    expect(options[0]).toHaveTextContent('Select a nakshatra')
    expect(screen.getByLabelText('Nakshatra')).toHaveDisplayValue('Select a nakshatra')
  })

  it('rejects an offering date in the past', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<OrderForm onSubmit={handleSubmit} />)

    await fillValidDetails(user, formatOfferingDate(addDays(startOfToday(), -1)))
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    const offeringDate = screen.getByLabelText('Offering date')
    await waitFor(() => {
      expect(offeringDate).toHaveAccessibleDescription('The offering date cannot be in the past')
    })
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(offeringDate).toHaveAttribute('aria-invalid', 'true')
    expect(offeringDate).toHaveAttribute('min', formatOfferingDate(startOfToday()))
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('clears an error as soon as the field becomes valid', async () => {
    const user = userEvent.setup()
    render(<OrderForm onSubmit={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Place order' }))
    await screen.findAllByRole('alert')
    await user.type(screen.getByLabelText('Phone number'), '9876543210')

    await waitFor(() => {
      expect(screen.getByLabelText('Phone number')).not.toHaveAttribute('aria-invalid')
    })
    expect(screen.getByLabelText('Phone number')).not.toHaveAccessibleDescription()
    expect(screen.getAllByRole('alert')).toHaveLength(3)
  })

  it('submits the validated values with a trimmed name and a 10 digit phone number', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<OrderForm onSubmit={handleSubmit} />)
    const offeringDate = formatOfferingDate(addDays(startOfToday(), 3))

    await fillValidDetails(user, offeringDate)
    await user.click(screen.getByRole('button', { name: 'Place order' }))

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledTimes(1)
    })
    expect(handleSubmit.mock.calls[0][0]).toEqual({
      devoteeName: 'Lakshmi Nair',
      phone: '9876543210',
      nakshatra: 'Rohini',
      offeringDate,
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('marks the form busy and ignores presses on the button while the order is being placed', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()
    render(<OrderForm onSubmit={handleSubmit} isPlacingOrder />)

    await fillValidDetails(user, formatOfferingDate(addDays(startOfToday(), 3)))
    const placingButton = screen.getByRole('button', { name: 'Placing order…' })
    await user.click(placingButton)
    await user.keyboard('{Enter}')

    expect(screen.getByRole('form', { name: 'Devotee details' })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(placingButton).toHaveAttribute('aria-disabled', 'true')
    expect(placingButton).toBeEnabled()
    expect(placingButton).toHaveFocus()
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('announces why the order failed once through the alert and moves focus to Place order', () => {
    render(
      <OrderForm
        onSubmit={vi.fn()}
        placeOrderError={new Error('Network error. Please try again.')}
      />,
    )

    const placeOrderButton = screen.getByRole('button', { name: 'Place order' })
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Your order was not placed.')
    expect(alert).toHaveTextContent('Network error. Please try again. Your cart and details are kept.')
    expect(placeOrderButton).toHaveFocus()
    expect(placeOrderButton).toHaveAttribute('aria-disabled', 'false')
    expect(placeOrderButton).not.toHaveAccessibleDescription()
  })
})
