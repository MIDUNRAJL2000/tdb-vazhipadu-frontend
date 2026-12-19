import '@testing-library/jest-dom/vitest'
import { emptyCart, useCartStore } from '../store/cartStore'
import { useLastOrderStore } from '../store/lastOrderStore'

afterEach(() => {
  useCartStore.setState(emptyCart)
  useLastOrderStore.setState({ placedOrder: null })
  localStorage.clear()
})
