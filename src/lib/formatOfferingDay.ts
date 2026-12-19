import { format, parse } from 'date-fns'
import { OFFERING_DATE_FORMAT } from './orderFormSchema'

export function formatOfferingDay(offeringDate: string): string {
  return format(parse(offeringDate, OFFERING_DATE_FORMAT, new Date()), 'd MMMM yyyy')
}
