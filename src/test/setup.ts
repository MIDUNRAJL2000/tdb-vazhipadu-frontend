import '@testing-library/jest-dom/vitest'
import { emptyCart, useCartStore } from '../store/cartStore'

afterEach(() => {
  useCartStore.setState(emptyCart)
  localStorage.clear()
})
