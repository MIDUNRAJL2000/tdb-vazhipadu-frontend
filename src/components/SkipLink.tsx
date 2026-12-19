import type { MouseEvent } from 'react'

type SkipLinkProps = {
  targetId: string
  label: string
}

function SkipLink({ targetId, label }: SkipLinkProps) {
  function focusTarget(event: MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(targetId)
    if (target) {
      event.preventDefault()
      target.focus()
    }
  }

  return (
    <a
      href={`#${targetId}`}
      onClick={focusTarget}
      className="sr-only bg-white font-semibold text-amber-900 focus:not-sr-only focus:flex focus:min-h-11 focus:items-center focus:px-4 focus:py-3 focus:underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber-800"
    >
      {label}
    </a>
  )
}

export default SkipLink
