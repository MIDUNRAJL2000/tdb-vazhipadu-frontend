import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { apiConfig } from '../api/client'
import { renderWithProviders } from '../test/renderWithProviders'
import OfferingsPage from './OfferingsPage'

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
})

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

    expect(screen.getByText('No offerings match "zzz"')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Offerings' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(screen.getByLabelText('Search offerings')).toHaveValue('')
    expect(within(await findOfferingList()).getByRole('heading', { name: 'Archana' })).toBeInTheDocument()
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
  })
})
