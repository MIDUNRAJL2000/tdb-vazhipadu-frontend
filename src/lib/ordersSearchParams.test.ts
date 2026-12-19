import {
  filterInputNavigationState,
  isFilterInputNavigation,
  readOrdersQuery,
  withFilter,
  withPage,
  withoutFilters,
} from './ordersSearchParams'

describe('readOrdersQuery', () => {
  it('reads valid filters and the page', () => {
    const searchParams = new URLSearchParams('status=cancelled&date=2030-01-15&phone=98&page=3')

    expect(readOrdersQuery(searchParams)).toEqual({
      status: 'cancelled',
      date: '2030-01-15',
      phone: '98',
      page: 3,
    })
  })

  it('ignores unknown values and falls back to page 1', () => {
    const searchParams = new URLSearchParams('status=lost&date=tomorrow&phone=%20&page=abc')

    expect(readOrdersQuery(searchParams)).toEqual({
      status: undefined,
      date: undefined,
      phone: undefined,
      page: 1,
    })
  })

  it.each(['0', '-2', '1.5'])('treats page %s as page 1', (page) => {
    expect(readOrdersQuery(new URLSearchParams({ page })).page).toBe(1)
  })
})

describe('search param updates', () => {
  it('sets a filter and drops the page', () => {
    const next = withFilter(new URLSearchParams('phone=98&page=4'), 'status', 'confirmed')

    expect(next.toString()).toBe('phone=98&status=confirmed')
  })

  it('removes a filter when its value is empty', () => {
    const next = withFilter(new URLSearchParams('status=confirmed&phone=98'), 'phone', '')

    expect(next.toString()).toBe('status=confirmed')
  })

  it('keeps page 1 out of the URL', () => {
    expect(withPage(new URLSearchParams('page=3'), 1).toString()).toBe('')
    expect(withPage(new URLSearchParams(''), 2).toString()).toBe('page=2')
  })

  it('clears every filter and the page', () => {
    const next = withoutFilters(new URLSearchParams('status=cancelled&date=2030-01-15&phone=98&page=2'))

    expect(next.toString()).toBe('')
  })
})

describe('isFilterInputNavigation', () => {
  it('recognises navigations made by the date and phone boxes', () => {
    expect(isFilterInputNavigation(filterInputNavigationState)).toBe(true)
  })

  it.each([null, undefined, 'order-filters', {}, { source: 'header' }])(
    'rejects %o',
    (state) => {
      expect(isFilterInputNavigation(state)).toBe(false)
    },
  )
})
