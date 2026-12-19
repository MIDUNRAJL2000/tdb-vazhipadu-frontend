const buttonClassName =
  'min-h-11 rounded border border-stone-500 bg-white px-4 py-2 font-medium hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 aria-disabled:cursor-not-allowed aria-disabled:border-stone-300 aria-disabled:bg-stone-100 aria-disabled:text-stone-700'

type PaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  const isFirstPage = page <= 1
  const isLastPage = page >= pageCount

  function goToPreviousPage() {
    if (!isFirstPage) {
      onPageChange(page - 1)
    }
  }

  function goToNextPage() {
    if (!isLastPage) {
      onPageChange(page + 1)
    }
  }

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={goToPreviousPage}
        aria-disabled={isFirstPage}
        className={buttonClassName}
      >
        Previous
      </button>
      <p aria-live="polite">
        Page {page} of {pageCount}
      </p>
      <button
        type="button"
        onClick={goToNextPage}
        aria-disabled={isLastPage}
        className={buttonClassName}
      >
        Next
      </button>
    </nav>
  )
}

export default Pagination
