import { formatOfferingDay } from './formatOfferingDay'

describe('formatOfferingDay', () => {
  it('writes the offering date with the day, full month and year', () => {
    expect(formatOfferingDay('2027-01-05')).toBe('5 January 2027')
  })
})
