import type { Offering } from '../api/types'
import OfferingList from './OfferingList'

type OfferingResultsProps = {
  offerings: Offering[]
  searchText: string
  onClearSearch: () => void
}

function matchesSearch(offering: Offering, normalizedSearchText: string): boolean {
  return offering.name.toLowerCase().includes(normalizedSearchText)
}

function OfferingResults({ offerings, searchText, onClearSearch }: OfferingResultsProps) {
  const normalizedSearchText = searchText.trim().toLowerCase()
  const matchingOfferings = offerings.filter((offering) =>
    matchesSearch(offering, normalizedSearchText),
  )

  if (offerings.length === 0) {
    return <p>This temple has no offerings yet.</p>
  }

  if (matchingOfferings.length === 0) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p>No offerings match "{searchText.trim()}"</p>
        <button
          type="button"
          onClick={onClearSearch}
          className="rounded border border-amber-800 px-3 py-2 font-medium text-amber-900 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Clear search
        </button>
      </div>
    )
  }

  return <OfferingList offerings={matchingOfferings} />
}

export default OfferingResults
