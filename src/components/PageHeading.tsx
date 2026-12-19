import type { ReactNode, Ref } from 'react'

type PageHeadingProps = {
  children: ReactNode
  ref?: Ref<HTMLHeadingElement>
}

function PageHeading({ children, ref }: PageHeadingProps) {
  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className="text-2xl font-semibold break-words focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
    >
      {children}
    </h1>
  )
}

export default PageHeading
