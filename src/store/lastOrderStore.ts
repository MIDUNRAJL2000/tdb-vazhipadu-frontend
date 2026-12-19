import { create } from 'zustand'
import type { Order } from '../api/types'

type LastOrderState = {
  placedOrder: Order | null
  setPlacedOrder: (order: Order) => void
  clearPlacedOrder: () => void
}

export const useLastOrderStore = create<LastOrderState>()((set) => ({
  placedOrder: null,
  setPlacedOrder: (order) => set({ placedOrder: order }),
  clearPlacedOrder: () => set({ placedOrder: null }),
}))
