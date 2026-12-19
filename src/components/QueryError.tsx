type QueryErrorProps = {
  message: string
  onRetry: () => void
}

function QueryError({ message, onRetry }: QueryErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded border border-red-300 bg-red-50 p-4 text-red-900"
    >
      <p className="min-w-0 break-words">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 rounded bg-red-700 px-3 py-2 font-medium text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Try again
      </button>
    </div>
  )
}

export default QueryError
