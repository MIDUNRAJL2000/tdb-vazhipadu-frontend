import { screen, within } from '@testing-library/react'
import type { Order } from '../api/types'
import { renderWithProviders } from '../test/renderWithProviders'
import OrdersTable from './OrdersTable'

const order: Order = {
  id: 'ORD-2001',
  templeId: 'sabarimala',
  devoteeName: 'Lakshmi Nair',
  phone: '9876543210',
  nakshatra: 'Rohini',
  offeringDate: '2030-01-15',
  lines: [{ offeringId: 'sabarimala-1', offeringName: 'Pushpanjali', unitPrice: 30, quantity: 1 }],
  total: 30,
  status: 'confirmed',
  createdAt: '2030-01-01T10:00:00.000Z',
}

describe('OrdersTable', () => {
  it('sets explicit table roles so the stacked phone layout keeps its table semantics', () => {
    renderWithProviders(<OrdersTable orders={[order]} onOrderCancelled={vi.fn()} />)

    const table = screen.getByRole('table', { name: 'Orders' })
    expect(table).toHaveAttribute('role', 'table')
    for (const rowGroup of within(table).getAllByRole('rowgroup')) {
      expect(rowGroup).toHaveAttribute('role', 'rowgroup')
    }
    for (const row of within(table).getAllByRole('row')) {
      expect(row).toHaveAttribute('role', 'row')
    }
    const columnHeaders = within(table).getAllByRole('columnheader')
    expect(columnHeaders.map((header) => header.textContent)).toEqual([
      'Order',
      'Offering date',
      'Devotee',
      'Offerings',
      'Total',
      'Status',
      'Actions',
    ])
    for (const header of columnHeaders) {
      expect(header).toHaveAttribute('role', 'columnheader')
    }
    expect(within(table).getByRole('rowheader', { name: 'ORD-2001' })).toHaveAttribute('role', 'rowheader')
    for (const cell of within(table).getAllByRole('cell')) {
      expect(cell).toHaveAttribute('role', 'cell')
    }
  })
})
