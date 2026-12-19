type OfferingSearchProps = {
  searchText: string
  onSearchTextChange: (searchText: string) => void
}

function OfferingSearch({ searchText, onSearchTextChange }: OfferingSearchProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="offering-search" className="font-medium">
        Search offerings
      </label>
      <input
        id="offering-search"
        type="search"
        value={searchText}
        onChange={(event) => onSearchTextChange(event.target.value)}
        placeholder="For example, Pushpanjali"
        autoComplete="off"
        className="w-full rounded border border-stone-400 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      />
    </div>
  )
}

export default OfferingSearch
