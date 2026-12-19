import type { Offering } from '../api/types'
import OfferingList from './OfferingList'

type OfferingResultsProps = {
  offerings: Offering[]
  matchingOfferings: Offering[]
  onClearSearch: () => void
  onAddToCart: (offering: Offering) => void
}

function OfferingResults({
  offerings,
  matchingOfferings,
  onClearSearch,
  onAddToCart,
}: OfferingResultsProps) {
  if (offerings.length === 0) {
    return null
  }

  if (matchingOfferings.length === 0) {
    return (
      <div>
        <button
          type="button"
          onClick={onClearSearch}
          className="min-h-11 rounded border border-amber-800 bg-white px-4 py-2 font-medium text-amber-900 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Clear search
        </button>
      </div>
    )
  }

  return <OfferingList offerings={matchingOfferings} onAddToCart={onAddToCart} />
}

export default OfferingResults
