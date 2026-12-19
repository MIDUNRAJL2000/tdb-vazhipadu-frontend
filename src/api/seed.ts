import { faker } from '@faker-js/faker/locale/en_IN'
import { addDays, format } from 'date-fns'
import { NAKSHATRAS } from '../lib/nakshatras'
import type { Offering, Order, OrderLine, Temple } from './types'

export const SEED_ORDER_COUNT = 50

export const seedTemples: Temple[] = [
  { id: 'sabarimala', name: 'Sabarimala Sree Dharma Sastha Temple', location: 'Pathanamthitta' },
  { id: 'ettumanoor', name: 'Ettumanoor Mahadeva Temple', location: 'Kottayam' },
  { id: 'aranmula', name: 'Aranmula Parthasarathy Temple', location: 'Pathanamthitta' },
]

type OfferingSeed = Pick<Offering, 'name' | 'price' | 'active'>

const offeringSeedsByTemple: Record<string, OfferingSeed[]> = {
  sabarimala: [
    { name: 'Pushpanjali', price: 30, active: true },
    { name: 'Archana', price: 50, active: true },
    { name: 'Neyyabhishekam', price: 100, active: true },
    { name: 'Ganapathi Homam', price: 300, active: true },
    { name: 'Aravana Payasam', price: 100, active: true },
    { name: 'Appam', price: 45, active: true },
    { name: 'Neerajanam', price: 75, active: true },
    { name: 'Pushpabhishekam', price: 12500, active: true },
    { name: 'Udayasthamana Pooja', price: 61800, active: false },
    { name: 'Padi Pooja', price: 137900, active: false },
  ],
  ettumanoor: [
    { name: 'Pushpanjali', price: 30, active: true },
    { name: 'Archana', price: 50, active: true },
    { name: 'Dhara', price: 150, active: true },
    { name: 'Mrityunjaya Homam', price: 500, active: true },
    { name: 'Rudrabhishekam', price: 400, active: true },
    { name: 'Vilakku', price: 20, active: true },
    { name: 'Nei Vilakku', price: 25, active: true },
    { name: 'Ganapathi Homam', price: 300, active: true },
    { name: 'Bhagavathi Seva', price: 250, active: false },
  ],
  aranmula: [
    { name: 'Pushpanjali', price: 30, active: true },
    { name: 'Archana', price: 50, active: true },
    { name: 'Palpayasam', price: 80, active: true },
    { name: 'Vella Nivedyam', price: 60, active: true },
    { name: 'Thulabharam', price: 500, active: true },
    { name: 'Vilakku', price: 20, active: true },
    { name: 'Sahasranama Archana', price: 100, active: false },
    { name: 'Valla Sadya', price: 250000, active: false },
  ],
}

export const seedOfferings: Offering[] = seedTemples.flatMap((temple) =>
  offeringSeedsByTemple[temple.id].map((offering, index) => ({
    id: `${temple.id}-${index + 1}`,
    templeId: temple.id,
    ...offering,
  })),
)

const ORDER_ID_PREFIX = 'ORD-'
export const FIRST_ORDER_NUMBER = 1001

export function formatOrderId(orderNumber: number): string {
  return `${ORDER_ID_PREFIX}${orderNumber}`
}

function createSeedOrder(orderNumber: number): Order {
  const temple = faker.helpers.arrayElement(seedTemples)
  const activeOfferings = seedOfferings.filter(
    (offering) => offering.templeId === temple.id && offering.active,
  )
  const chosenOfferings = faker.helpers.arrayElements(activeOfferings, { min: 1, max: 3 })
  const lines: OrderLine[] = chosenOfferings.map((offering) => ({
    offeringId: offering.id,
    offeringName: offering.name,
    unitPrice: offering.price,
    quantity: faker.number.int({ min: 1, max: 3 }),
  }))
  const createdAt = faker.date.recent({ days: 30 })
  const offeringDate = addDays(createdAt, faker.number.int({ min: 0, max: 30 }))

  return {
    id: formatOrderId(orderNumber),
    templeId: temple.id,
    devoteeName: faker.person.fullName(),
    phone: `${faker.helpers.arrayElement(['6', '7', '8', '9'])}${faker.string.numeric(9)}`,
    nakshatra: faker.helpers.arrayElement(NAKSHATRAS),
    offeringDate: format(offeringDate, 'yyyy-MM-dd'),
    lines,
    total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    status: faker.helpers.weightedArrayElement([
      { weight: 85, value: 'confirmed' as const },
      { weight: 15, value: 'cancelled' as const },
    ]),
    createdAt: createdAt.toISOString(),
  }
}

export function createSeedOrders(): Order[] {
  faker.seed(9522)
  return Array.from({ length: SEED_ORDER_COUNT }, (_, index) =>
    createSeedOrder(FIRST_ORDER_NUMBER + index),
  )
}
