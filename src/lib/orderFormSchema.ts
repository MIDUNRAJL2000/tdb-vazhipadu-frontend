import { addYears, format, isAfter, isBefore, isValid, parse, startOfToday } from 'date-fns'
import { z } from 'zod'
import { NAKSHATRAS } from './nakshatras'

export const OFFERING_DATE_FORMAT = 'yyyy-MM-dd'
export const MIN_NAME_LENGTH = 2
export const MAX_NAME_LENGTH = 80

const indianMobileNumberPattern = /^[6-9]\d{9}$/

export function normalizePhoneNumber(phone: string): string {
  return phone.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')
}

export function earliestOfferingDate(): Date {
  return startOfToday()
}

export function latestOfferingDate(): Date {
  return addYears(startOfToday(), 1)
}

export function formatOfferingDate(date: Date): string {
  return format(date, OFFERING_DATE_FORMAT)
}

function offeringDateProblem(value: string): string | null {
  if (value === '') {
    return 'Choose the date of the offering'
  }
  const offeringDate = parse(value, OFFERING_DATE_FORMAT, new Date())
  if (!isValid(offeringDate)) {
    return 'Enter a valid date'
  }
  if (isBefore(offeringDate, earliestOfferingDate())) {
    return 'The offering date cannot be in the past'
  }
  if (isAfter(offeringDate, latestOfferingDate())) {
    return 'Choose a date within one year from today'
  }
  return null
}

export const orderFormSchema = z.object({
  devoteeName: z
    .string()
    .trim()
    .min(1, 'Enter the devotee name')
    .min(MIN_NAME_LENGTH, `Name must be at least ${MIN_NAME_LENGTH} characters`)
    .max(MAX_NAME_LENGTH, `Name must be at most ${MAX_NAME_LENGTH} characters`),
  phone: z
    .string()
    .transform(normalizePhoneNumber)
    .pipe(
      z
        .string()
        .min(1, 'Enter a mobile number')
        .regex(
          indianMobileNumberPattern,
          'Enter a 10 digit Indian mobile number starting with 6, 7, 8 or 9',
        ),
    ),
  nakshatra: z.string().pipe(z.enum(NAKSHATRAS, { error: 'Select a nakshatra' })),
  offeringDate: z.string().superRefine((value, context) => {
    const problem = offeringDateProblem(value)
    if (problem) {
      context.addIssue({ code: 'custom', message: problem })
    }
  }),
})

export type OrderFormInput = z.input<typeof orderFormSchema>
export type OrderFormValues = z.output<typeof orderFormSchema>

export const emptyOrderForm: OrderFormInput = {
  devoteeName: '',
  phone: '',
  nakshatra: '',
  offeringDate: '',
}
