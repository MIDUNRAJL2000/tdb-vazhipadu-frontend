import type { Ref } from 'react'

type OfferingSearchProps = {
  searchText: string
  onSearchTextChange: (searchText: string) => void
  ref?: Ref<HTMLInputElement>
}

function OfferingSearch({ searchText, onSearchTextChange, ref }: OfferingSearchProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor="offering-search" className="font-medium">
        Search offerings
      </label>
      <input
        ref={ref}
        id="offering-search"
        type="search"
        value={searchText}
        onChange={(event) => onSearchTextChange(event.target.value)}
        placeholder="For example, Pushpanjali"
        autoComplete="off"
        className="min-h-11 w-full rounded border border-stone-500 bg-white px-3 py-2 placeholder:text-stone-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
      />
    </div>
  )
}

export default OfferingSearch
