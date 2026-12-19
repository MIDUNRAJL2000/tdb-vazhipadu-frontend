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
      className="sr-only rounded bg-white px-4 py-3 font-semibold text-amber-900 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
    >
      {label}
    </a>
  )
}

export default SkipLink
