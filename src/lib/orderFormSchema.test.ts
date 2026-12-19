import { addDays, addYears, startOfToday } from 'date-fns'
import { formatOfferingDate, normalizePhoneNumber, orderFormSchema } from './orderFormSchema'

const today = startOfToday()

const validInput = {
  devoteeName: '  Lakshmi Nair  ',
  phone: '+91 98765 43210',
  nakshatra: 'Rohini',
  offeringDate: formatOfferingDate(today),
}

function errorFor(field: keyof typeof validInput, value: string): string | undefined {
  const result = orderFormSchema.safeParse({ ...validInput, [field]: value })
  return result.error?.issues.find((issue) => issue.path[0] === field)?.message
}

describe('orderFormSchema', () => {
  it('accepts valid details, trims the name and keeps only the 10 phone digits', () => {
    expect(orderFormSchema.parse(validInput)).toEqual({
      devoteeName: 'Lakshmi Nair',
      phone: '9876543210',
      nakshatra: 'Rohini',
      offeringDate: formatOfferingDate(today),
    })
  })

  it.each([
    ['98765 43210', '9876543210'],
    ['+919876543210', '9876543210'],
    ['09876543210', '9876543210'],
    ['98765-43210', '9876543210'],
  ])('normalizes the phone number %s to %s', (phone, digits) => {
    expect(normalizePhoneNumber(phone)).toBe(digits)
    expect(errorFor('phone', phone)).toBeUndefined()
  })

  it.each([
    ['', 'Enter a mobile number'],
    ['12345', 'Enter a 10 digit Indian mobile number starting with 6, 7, 8 or 9'],
    ['5876543210', 'Enter a 10 digit Indian mobile number starting with 6, 7, 8 or 9'],
    ['98765432101', 'Enter a 10 digit Indian mobile number starting with 6, 7, 8 or 9'],
  ])('rejects the phone number "%s"', (phone, message) => {
    expect(errorFor('phone', phone)).toBe(message)
  })

  it.each([
    ['', 'Enter the devotee name'],
    ['   ', 'Enter the devotee name'],
    [' A ', 'Name must be at least 2 characters'],
    ['A'.repeat(81), 'Name must be at most 80 characters'],
  ])('rejects the name "%s"', (name, message) => {
    expect(errorFor('devoteeName', name)).toBe(message)
  })

  it('requires a nakshatra from the list', () => {
    expect(errorFor('nakshatra', '')).toBe('Select a nakshatra')
    expect(errorFor('nakshatra', 'Pluto')).toBe('Select a nakshatra')
  })

  it('accepts today and one year ahead but rejects past, far future and invalid dates', () => {
    expect(errorFor('offeringDate', formatOfferingDate(addYears(today, 1)))).toBeUndefined()
    expect(errorFor('offeringDate', '')).toBe('Choose the date of the offering')
    expect(errorFor('offeringDate', formatOfferingDate(addDays(today, -1)))).toBe(
      'The offering date cannot be in the past',
    )
    expect(errorFor('offeringDate', formatOfferingDate(addDays(addYears(today, 1), 1)))).toBe(
      'Choose a date within one year from today',
    )
    expect(errorFor('offeringDate', '2026-02-30')).toBe('Enter a valid date')
  })
})
