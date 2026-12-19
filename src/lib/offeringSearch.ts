import type { Offering } from '../api/types'

function normalizeSearchText(searchText: string): string {
  return searchText.trim().toLowerCase()
}

function countOfferings(count: number): string {
  return count === 1 ? '1 offering' : `${count} offerings`
}

export function filterOfferingsByName(offerings: Offering[], searchText: string): Offering[] {
  const normalizedSearchText = normalizeSearchText(searchText)
  return offerings.filter((offering) =>
    offering.name.toLowerCase().includes(normalizedSearchText),
  )
}

export function describeOfferingResults(
  offeringCount: number,
  matchingCount: number,
  searchText: string,
): string {
  const trimmedSearchText = searchText.trim()
  if (offeringCount === 0) {
    return 'This temple has no offerings yet.'
  }
  if (trimmedSearchText === '') {
    return countOfferings(offeringCount)
  }
  if (matchingCount === 0) {
    return `No offerings match "${trimmedSearchText}"`
  }
  const verb = matchingCount === 1 ? 'matches' : 'match'
  return `${matchingCount} of ${countOfferings(offeringCount)} ${verb} "${trimmedSearchText}"`
}
