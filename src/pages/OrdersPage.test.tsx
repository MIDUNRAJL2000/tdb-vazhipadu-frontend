import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useLocation, useNavigate } from 'react-router'
import App from '../App'
import { apiConfig, cancelOrder, getOrders } from '../api/client'
import { renderWithProviders } from '../test/renderWithProviders'
import OrdersPage from './OrdersPage'

vi.mock('../api/client', async (importOriginal) => {
  const actualClient = await importOriginal<typeof import('../api/client')>()
  return {
    ...actualClient,
    getOrders: vi.fn(actualClient.getOrders),
    cancelOrder: vi.fn(actualClient.cancelOrder),
  }
})

function CurrentSearch() {
  const location = useLocation()
  return <output aria-label="Current search">{location.search}</output>
}

function BrowserBackButton() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => void navigate(-1)}>
      Browser back
    </button>
  )
}

function renderOrdersPage(url: string) {
  return renderWithProviders(
    <>
      <OrdersPage />
      <CurrentSearch />
      <BrowserBackButton />
    </>,
    { route: url },
  )
}

async function findOrderRows() {
  const table = await screen.findByRole('table', { name: 'Orders' })
  const [, ...orderRows] = within(table).getAllByRole('row')
  return orderRows
}

function statusOf(row: HTMLElement) {
  return within(row).getByText(/^(Confirmed|Cancelled)$/).textContent
}

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
})

afterEach(() => {
  vi.mocked(getOrders).mockReset()
  vi.mocked(cancelOrder).mockReset()
})

describe('OrdersPage', () => {
  it('lists the newest orders with date, devotee, offerings, total and status', async () => {
    renderOrdersPage('/orders')

    expect(screen.getByRole('heading', { name: 'Orders' })).toBeInTheDocument()
    expect(screen.getByText('Loading orders…')).toHaveAttribute('role', 'status')

    const rows = await findOrderRows()

    expect(rows).toHaveLength(10)
    expect(within(rows[0]).getByText(/^\d{1,2} [A-Z][a-z]{2} \d{4}$/)).toBeInTheDocument()
    expect(within(rows[0]).getByText(/^[\w ]+ × \d(, [\w ]+ × \d)*$/)).toBeInTheDocument()
    expect(within(rows[0]).getByText(/^₹[\d,]+$/)).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 1 of 5')
  })

  it('shows only cancelled orders and goes back to page 1 when filtering by status', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?page=2')

    const pagination = await screen.findByRole('navigation', { name: 'Pagination' })
    expect(pagination).toHaveTextContent('Page 2 of 5')

    await user.selectOptions(screen.getByLabelText('Status'), 'Cancelled')

    expect(screen.getByLabelText('Current search')).toHaveTextContent('?status=cancelled')
    await waitFor(async () => {
      const rows = await findOrderRows()
      expect(rows.map(statusOf)).toEqual(rows.map(() => 'Cancelled'))
    })
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 1 of')
  })

  it('restores the filters and page from the URL after a refresh', async () => {
    renderOrdersPage('/orders?status=confirmed&page=2')

    expect(screen.getByLabelText('Status')).toHaveDisplayValue('Confirmed')
    const rows = await findOrderRows()
    expect(rows.map(statusOf)).toEqual(rows.map(() => 'Confirmed'))
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 2 of')
    expect(getOrders).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'confirmed', page: 2 }))
  })

  it('restores the phone and date filters from the URL', async () => {
    renderOrdersPage('/orders?phone=98&date=2030-01-15')

    expect(screen.getByLabelText('Phone number')).toHaveValue('98')
    expect(screen.getByLabelText('Offering date')).toHaveValue('2030-01-15')
    await waitFor(() =>
      expect(getOrders).toHaveBeenLastCalledWith(
        expect.objectContaining({ phone: '98', date: '2030-01-15', page: 1 }),
      ),
    )
  })

  it('empties the phone box when the header Orders link clears the URL', async () => {
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/orders?phone=98' })

    expect(screen.getByLabelText('Phone number')).toHaveValue('98')
    await screen.findByRole('table', { name: 'Orders' })

    await user.click(screen.getByRole('link', { name: 'Orders' }))

    expect(screen.getByLabelText('Phone number')).toHaveValue('')
    await waitFor(() =>
      expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 1 of 5'),
    )
  })

  it('refills the date and phone boxes from the URL when going back', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?phone=98&date=2030-01-15')

    await user.selectOptions(screen.getByLabelText('Status'), 'Cancelled')
    const phoneInput = screen.getByLabelText('Phone number')
    await user.clear(phoneInput)
    await user.type(phoneInput, '77')
    await user.clear(screen.getByLabelText('Offering date'))

    expect(screen.getByLabelText('Current search')).toHaveTextContent('?status=cancelled&phone=77')

    await user.click(screen.getByRole('button', { name: 'Browser back' }))

    expect(screen.getByLabelText('Current search')).toHaveTextContent('?phone=98&date=2030-01-15')
    expect(phoneInput).toHaveValue('98')
    expect(screen.getByLabelText('Offering date')).toHaveValue('2030-01-15')
    expect(screen.getByLabelText('Status')).toHaveDisplayValue('All')
  })

  it('moves between pages and keeps the page in the URL', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders')

    const pagination = await screen.findByRole('navigation', { name: 'Pagination' })
    expect(within(pagination).getByRole('button', { name: 'Previous' })).toHaveAttribute('aria-disabled', 'true')

    await user.click(within(pagination).getByRole('button', { name: 'Next' }))

    expect(screen.getByLabelText('Current search')).toHaveTextContent('?page=2')
    expect(pagination).toHaveTextContent('Page 2 of 5')
  })

  it('searches by phone and goes back to page 1', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?page=3')

    const [firstRow] = await findOrderRows()
    const phone = within(firstRow).getByText(/^\d{10}$/).textContent ?? ''

    await user.type(screen.getByLabelText('Phone number'), phone)

    expect(screen.getByLabelText('Current search')).toHaveTextContent(`?phone=${phone}`)
    await waitFor(async () => {
      const rows = await findOrderRows()
      expect(rows.every((row) => within(row).queryByText(phone))).toBe(true)
    })
  })

  it('clamps a page past the end to the last page', async () => {
    renderOrdersPage('/orders?page=99')

    const pagination = await screen.findByRole('navigation', { name: 'Pagination' })

    expect(pagination).toHaveTextContent('Page 5 of 5')
    expect(screen.getByLabelText('Current search')).toHaveTextContent('?page=5')
  })

  it('offers to clear the filters when nothing matches', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?phone=12345678901')

    expect(await screen.findByText('No orders match these filters')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.queryByText('No orders match these filters')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Phone number')).toHaveValue('')
    expect(screen.getByLabelText('Current search')).toBeEmptyDOMElement()
    expect(await findOrderRows()).toHaveLength(10)
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Status')).toHaveFocus()
  })

  it('shows an error with a way to try again', async () => {
    const user = userEvent.setup()
    apiConfig.failureRate = 1
    renderOrdersPage('/orders')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Could not load orders')

    apiConfig.failureRate = 0
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))

    expect(await findOrderRows()).toHaveLength(10)
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toHaveFocus()
  })

  it('keeps focus on Next when it reaches the last page and ignores further presses', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?page=4')

    const pagination = await screen.findByRole('navigation', { name: 'Pagination' })
    const nextButton = within(pagination).getByRole('button', { name: 'Next' })
    nextButton.focus()
    await user.keyboard('{Enter}')

    await waitFor(() => expect(pagination).toHaveTextContent('Page 5 of 5'))
    expect(nextButton).toHaveFocus()
    expect(nextButton).toHaveAttribute('aria-disabled', 'true')

    await user.keyboard('{Enter}')

    expect(screen.getByLabelText('Current search')).toHaveTextContent('?page=5')
    expect(nextButton).toHaveFocus()
  })

  it('keeps focus on the confirm button while cancelling and after the cancel fails', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?status=confirmed')

    const [firstRow] = await findOrderRows()
    const orderId = within(firstRow).getByRole('rowheader').textContent ?? ''
    let failCancel = () => {}
    vi.mocked(cancelOrder).mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          failCancel = () => reject(new Error('Network error. Please try again.'))
        }),
    )

    await user.click(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` }))
    await user.tab({ shift: true })
    expect(within(firstRow).getByRole('button', { name: 'Yes, cancel' })).toHaveFocus()
    await user.keyboard('{Enter}')

    const cancellingButton = await within(firstRow).findByRole('button', { name: 'Cancelling…' })
    expect(cancellingButton).toHaveAttribute('aria-disabled', 'true')
    expect(cancellingButton).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(cancelOrder).toHaveBeenCalledTimes(1)

    act(() => failCancel())

    expect(await within(firstRow).findByRole('alert')).toHaveTextContent(`Could not cancel order ${orderId}`)
    const confirmButton = within(firstRow).getByRole('button', { name: 'Yes, cancel' })
    expect(confirmButton).toHaveAttribute('aria-disabled', 'false')
    expect(confirmButton).toHaveFocus()
  })

  it('moves focus to the next row when the Confirmed filter drops a cancelled order', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?status=confirmed')

    const [firstRow, secondRow] = await findOrderRows()
    const orderId = within(firstRow).getByRole('rowheader').textContent ?? ''
    const nextOrderId = within(secondRow).getByRole('rowheader').textContent ?? ''

    await user.click(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` }))
    await user.click(within(firstRow).getByRole('button', { name: 'Yes, cancel' }))

    await waitFor(() =>
      expect(screen.queryByRole('rowheader', { name: orderId })).not.toBeInTheDocument(),
    )
    expect(screen.getByRole('rowheader', { name: nextOrderId })).toHaveFocus()
  })

  it('leaves focus alone on a later page change when the cancelled order stayed in the list', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders')

    const orderRows = await findOrderRows()
    const confirmedRow = orderRows.find((row) => statusOf(row) === 'Confirmed')
    if (!confirmedRow) {
      throw new Error('Expected a confirmed order on the first page')
    }
    const orderId = within(confirmedRow).getByRole('rowheader').textContent ?? ''

    await user.click(within(confirmedRow).getByRole('button', { name: `Cancel order ${orderId}` }))
    await user.click(within(confirmedRow).getByRole('button', { name: 'Yes, cancel' }))

    await waitFor(() => expect(getOrders).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(statusOf(confirmedRow)).toBe('Cancelled'))
    expect(within(confirmedRow).getByRole('rowheader', { name: orderId })).toHaveFocus()

    act(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    })
    const pagination = screen.getByRole('navigation', { name: 'Pagination' })
    fireEvent.click(within(pagination).getByRole('button', { name: 'Next' }))

    await waitFor(() => expect(pagination).toHaveTextContent('Page 2 of 5'))
    await waitFor(() =>
      expect(screen.queryByRole('rowheader', { name: orderId })).not.toBeInTheDocument(),
    )
    expect(document.body).toHaveFocus()
  })

  it('marks an order cancelled after confirming, without reloading the list', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?status=confirmed')

    const [firstRow] = await findOrderRows()
    const orderId = within(firstRow).getByRole('rowheader').textContent ?? ''
    vi.mocked(getOrders).mockImplementation(() => new Promise(() => {}))

    await user.click(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` }))

    expect(within(firstRow).getByRole('group', { name: `Cancel order ${orderId}?` })).toBeInTheDocument()
    expect(within(firstRow).getByRole('button', { name: 'Keep order' })).toHaveFocus()

    await user.click(within(firstRow).getByRole('button', { name: 'Yes, cancel' }))

    await waitFor(() => expect(statusOf(firstRow)).toBe('Cancelled'))
    expect(within(firstRow).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    expect(within(firstRow).getByRole('rowheader', { name: orderId })).toHaveFocus()
    expect(within(firstRow).getByText('Cancelled').parentElement).toHaveAttribute('aria-live', 'polite')
  })

  it('keeps the order when the cancellation is not confirmed', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?status=confirmed')

    const [firstRow] = await findOrderRows()
    const orderId = within(firstRow).getByRole('rowheader').textContent ?? ''

    await user.click(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` }))
    await user.click(within(firstRow).getByRole('button', { name: 'Keep order' }))

    expect(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` })).toHaveFocus()
    expect(statusOf(firstRow)).toBe('Confirmed')
  })

  it('keeps focus in the phone box while a cancel confirmation is open', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?status=confirmed')

    const [firstRow] = await findOrderRows()
    const orderId = within(firstRow).getByRole('rowheader').textContent ?? ''
    await user.click(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` }))
    expect(within(firstRow).getByRole('button', { name: 'Keep order' })).toHaveFocus()

    const phoneInput = screen.getByLabelText('Phone number')
    await user.click(phoneInput)
    await user.type(phoneInput, '987')

    await waitFor(() => expect(getOrders).toHaveBeenLastCalledWith(expect.objectContaining({ phone: '987' })))
    expect(phoneInput).toHaveFocus()
    expect(phoneInput).toHaveValue('987')
  })

  it('shows an alert on the row and keeps the status when cancelling fails', async () => {
    const user = userEvent.setup()
    renderOrdersPage('/orders?status=confirmed')

    const [firstRow] = await findOrderRows()
    const orderId = within(firstRow).getByRole('rowheader').textContent ?? ''
    await user.click(within(firstRow).getByRole('button', { name: `Cancel order ${orderId}` }))

    apiConfig.failureRate = 1
    await user.click(within(firstRow).getByRole('button', { name: 'Yes, cancel' }))

    expect(await within(firstRow).findByRole('alert')).toHaveTextContent(`Could not cancel order ${orderId}`)
    expect(within(firstRow).getByRole('button', { name: 'Yes, cancel' })).toHaveAttribute('aria-describedby')
    expect(statusOf(firstRow)).toBe('Confirmed')
  })
})
