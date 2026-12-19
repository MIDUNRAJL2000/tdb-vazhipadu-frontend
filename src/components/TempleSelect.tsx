import type { Temple } from '../api/types'

type TempleSelectProps = {
  temples: Temple[]
  selectedTempleId: string
  onTempleChange: (templeId: string) => void
}

function TempleSelect({ temples, selectedTempleId, onTempleChange }: TempleSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor="temple-select" className="font-medium">
        Temple
      </label>
      <select
        id="temple-select"
        value={selectedTempleId}
        onChange={(event) => onTempleChange(event.target.value)}
        className="min-h-11 w-full rounded border border-stone-500 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        {temples.map((temple) => (
          <option key={temple.id} value={temple.id}>
            {temple.name}, {temple.location}
          </option>
        ))}
      </select>
    </div>
  )
}

export default TempleSelect
