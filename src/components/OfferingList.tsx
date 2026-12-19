import type { Offering } from '../api/types'
import OfferingCard from './OfferingCard'

type OfferingListProps = {
  offerings: Offering[]
}

function OfferingList({ offerings }: OfferingListProps) {
  return (
    <ul aria-label="Offerings" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {offerings.map((offering) => (
        <li key={offering.id}>
          <OfferingCard offering={offering} />
        </li>
      ))}
    </ul>
  )
}

export default OfferingList
