import type { Offering } from '../api/types'
import { describeOfferingResults, filterOfferingsByName } from './offeringSearch'

function makeOffering(name: string): Offering {
  return { id: name, templeId: 'temple', name, price: 30, active: true }
}

describe('filterOfferingsByName', () => {
  const offerings = [makeOffering('Pushpanjali'), makeOffering('Archana')]

  it('matches part of the name ignoring case and surrounding spaces', () => {
    expect(filterOfferingsByName(offerings, '  PUSH ')).toEqual([offerings[0]])
  })

  it('keeps every offering when the search is blank', () => {
    expect(filterOfferingsByName(offerings, '   ')).toEqual(offerings)
  })
})

describe('describeOfferingResults', () => {
  it('says when the temple has no offerings', () => {
    expect(describeOfferingResults(0, 0, 'push')).toBe('This temple has no offerings yet.')
  })

  it('counts every offering when there is no search', () => {
    expect(describeOfferingResults(10, 10, '')).toBe('10 offerings')
    expect(describeOfferingResults(1, 1, ' ')).toBe('1 offering')
  })

  it('says when nothing matches the search', () => {
    expect(describeOfferingResults(10, 0, ' zzz ')).toBe('No offerings match "zzz"')
  })

  it('counts the matches out of all offerings', () => {
    expect(describeOfferingResults(10, 2, 'push')).toBe('2 of 10 offerings match "push"')
    expect(describeOfferingResults(10, 1, 'arch')).toBe('1 of 10 offerings matches "arch"')
  })
})
