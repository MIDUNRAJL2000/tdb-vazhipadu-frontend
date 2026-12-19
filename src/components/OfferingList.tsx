import type { Offering } from '../api/types'
import OfferingCard from './OfferingCard'

type OfferingListProps = {
  offerings: Offering[]
  onAddToCart: (offering: Offering) => void
}

function OfferingList({ offerings, onAddToCart }: OfferingListProps) {
  return (
    <ul aria-label="Offerings" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {offerings.map((offering) => (
        <li key={offering.id}>
          <OfferingCard offering={offering} onAddToCart={onAddToCart} />
        </li>
      ))}
    </ul>
  )
}

export default OfferingList
