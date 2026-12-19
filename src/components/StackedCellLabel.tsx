type StackedCellLabelProps = {
  label: string
}

function StackedCellLabel({ label }: StackedCellLabelProps) {
  return (
    <>
      <span className="font-medium text-stone-700 lg:hidden">{label}</span>{' '}
    </>
  )
}

export default StackedCellLabel
