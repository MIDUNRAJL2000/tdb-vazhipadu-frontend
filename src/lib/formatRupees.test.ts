import { formatRupees } from './formatRupees'

describe('formatRupees', () => {
  it('formats whole rupees with the rupee sign', () => {
    expect(formatRupees(30)).toBe('₹30')
  })

  it('groups large amounts the Indian way', () => {
    expect(formatRupees(137900)).toBe('₹1,37,900')
  })
})
