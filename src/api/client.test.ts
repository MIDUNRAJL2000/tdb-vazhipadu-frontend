import {
  ApiError,
  apiConfig,
  cancelOrder,
  createOrder,
  getOfferings,
  getOrders,
  getTemples,
} from './client'
import { SEED_ORDER_COUNT } from './seed'
import type { CreateOrderRequest, Offering } from './types'

async function findOffering(templeId: string, name: string): Promise<Offering> {
  const offerings = await getOfferings(templeId)
  const offering = offerings.find((candidate) => candidate.name === name)
  if (!offering) {
    throw new Error(`${name} missing from seed`)
  }
  return offering
}

async function buildRequest(): Promise<CreateOrderRequest> {
  const [temple] = await getTemples()
  const pushpanjali = await findOffering(temple.id, 'Pushpanjali')
  const archana = await findOffering(temple.id, 'Archana')
  return {
    templeId: temple.id,
    devoteeName: 'Lakshmi Nair',
    phone: '9876543210',
    nakshatra: 'Rohini',
    offeringDate: '2030-01-15',
    lines: [
      { offeringId: pushpanjali.id, quantity: 2 },
      { offeringId: archana.id, quantity: 1 },
    ],
  }
}

beforeEach(() => {
  apiConfig.minDelayMs = 0
  apiConfig.maxDelayMs = 0
  apiConfig.failureRate = 0
})

describe('mock API', () => {
  it('seeds the orders and returns the first page by default', async () => {
    const result = await getOrders({})

    expect(result.total).toBe(SEED_ORDER_COUNT)
    expect(result.page).toBe(1)
    expect(result.items).toHaveLength(result.pageSize)
  })

  it('seeds temples with 8 to 10 offerings including Pushpanjali and Archana', async () => {
    const temples = await getTemples()
    expect(temples.length).toBeGreaterThanOrEqual(2)

    for (const temple of temples) {
      const offerings = await getOfferings(temple.id)
      expect(offerings.length).toBeGreaterThanOrEqual(8)
      expect(offerings.length).toBeLessThanOrEqual(10)
      expect(offerings.some((offering) => !offering.active)).toBe(true)
    }

    const [firstTemple] = temples
    expect(await findOffering(firstTemple.id, 'Pushpanjali')).toMatchObject({ price: 30 })
    expect(await findOffering(firstTemple.id, 'Archana')).toMatchObject({ price: 50 })
  })

  it('filters orders by status and pages the results', async () => {
    const firstPage = await getOrders({ status: 'confirmed', page: 1, pageSize: 5 })
    const secondPage = await getOrders({ status: 'confirmed', page: 2, pageSize: 5 })

    expect(firstPage.items).toHaveLength(5)
    expect(firstPage.items.every((order) => order.status === 'confirmed')).toBe(true)
    expect(secondPage.items[0].id).not.toBe(firstPage.items[0].id)
  })

  it('searches orders by phone number', async () => {
    const { items } = await getOrders({ pageSize: 1 })
    const phoneFragment = items[0].phone.slice(2, 7)

    const result = await getOrders({ phone: phoneFragment })

    expect(result.items.length).toBeGreaterThan(0)
    expect(result.items.every((order) => order.phone.includes(phoneFragment))).toBe(true)
  })

  it('creates an order with the total computed from offering prices', async () => {
    const order = await createOrder(await buildRequest())

    expect(order.total).toBe(110)
    expect(order.status).toBe('confirmed')
    expect((await getOrders({})).total).toBe(SEED_ORDER_COUNT + 1)
  })

  it('rejects an order for an inactive offering', async () => {
    const request = await buildRequest()
    const offerings = await getOfferings(request.templeId)
    const inactive = offerings.find((offering) => !offering.active)

    await expect(
      createOrder({ ...request, lines: [{ offeringId: inactive?.id ?? '', quantity: 1 }] }),
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('cancels an order', async () => {
    const order = await createOrder(await buildRequest())

    const cancelled = await cancelOrder(order.id)
    const { items } = await getOrders({ status: 'cancelled', pageSize: 100 })

    expect(cancelled.status).toBe('cancelled')
    expect(items.map((item) => item.id)).toContain(order.id)
  })

  it('rejects every call when the failure rate is 1 and stores nothing', async () => {
    const request = await buildRequest()
    const { total } = await getOrders({})
    apiConfig.failureRate = 1

    await expect(getTemples()).rejects.toBeInstanceOf(ApiError)
    await expect(createOrder(request)).rejects.toThrow(/network error/i)

    apiConfig.failureRate = 0
    expect((await getOrders({})).total).toBe(total)
  })
})
