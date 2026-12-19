import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { apiConfig } from './api/client'
import App from './App'
import { renderWithProviders } from './test/renderWithProviders'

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
})
