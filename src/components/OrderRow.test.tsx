import { screen, within } from '@testing-library/react'
import type { Order } from '../api/types'
import { renderWithProviders } from '../test/renderWithProviders'
import OrderRow from './OrderRow'

const order: Order = {
  id: 'ORD-2001',
  templeId: 'sabarimala',
  devoteeName: 'Lakshmi Nair',
  phone: '9876543210',
  nakshatra: 'Rohini',
  offeringDate: '2030-01-15',
  lines: [
    { offeringId: 'sabarimala-1', offeringName: 'Pushpanjali', unitPrice: 30, quantity: 2 },
    { offeringId: 'sabarimala-2', offeringName: 'Archana', unitPrice: 50, quantity: 1 },
  ],
  total: 110,
  status: 'confirmed',
  createdAt: '2030-01-01T10:00:00.000Z',
}

function renderRow(rowOrder: Order) {
  renderWithProviders(
    <table>
      <tbody>
        <OrderRow order={rowOrder} onCancelled={vi.fn()} />
      </tbody>
    </table>,
  )
  return screen.getByRole('row')
}

describe('OrderRow', () => {
  it('shows the date, devotee, offerings, total and status of an order', () => {
    const row = renderRow(order)

    expect(within(row).getByRole('rowheader', { name: 'ORD-2001' })).toBeInTheDocument()
    expect(within(row).getByText('15 Jan 2030')).toBeInTheDocument()
    expect(within(row).getByText('Lakshmi Nair')).toBeInTheDocument()
    expect(within(row).getByText('Pushpanjali × 2, Archana × 1')).toBeInTheDocument()
    expect(within(row).getByText('₹110')).toBeInTheDocument()
    expect(within(row).getByText('Confirmed')).toBeInTheDocument()
    expect(within(row).getByRole('button', { name: 'Cancel order ORD-2001' })).toBeInTheDocument()
  })

  it('shows a visible label in each cell for the stacked phone card, hidden from screen readers', () => {
    const row = renderRow(order)
    const visibleLabels = [
      ['Offering date', '15 Jan 2030'],
      ['Devotee', 'Lakshmi Nair 9876543210'],
      ['Offerings', 'Pushpanjali × 2, Archana × 1'],
      ['Total', '₹110'],
      ['Status', 'Confirmed'],
    ]

    for (const [label, value] of visibleLabels) {
      const cell = within(row).getByRole('cell', { name: value })
      expect(cell).toHaveTextContent(`${label} ${value}`)
      expect(within(cell).getByText(label)).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('offers no cancel action for a cancelled order', () => {
    const row = renderRow({ ...order, status: 'cancelled' })

    expect(within(row).getByText('Cancelled')).toBeInTheDocument()
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
  })
})
