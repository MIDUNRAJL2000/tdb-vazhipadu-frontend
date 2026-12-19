import type { Offering } from '../api/types'
import { formatRupees } from '../lib/formatRupees'

type OfferingCardProps = {
  offering: Offering
}

function OfferingCard({ offering }: OfferingCardProps) {
  const cardClassName = offering.active
    ? 'border-stone-300 bg-white'
    : 'border-stone-200 bg-stone-100 text-stone-500'
  return (
    <article
      aria-label={offering.name}
      className={`flex h-full flex-col gap-1 rounded border p-4 ${cardClassName}`}
    >
      <h2 className="text-lg font-semibold">{offering.name}</h2>
      <p className="text-base">{formatRupees(offering.price)}</p>
      {!offering.active && <p className="text-sm italic">Not available for booking</p>}
    </article>
  )
}

export default OfferingCard
