import { Spinner } from '#/components/ui/spinner'

// Fixed, so the spinner stays in place when the layout appears around it.
export function PageSpinner() {
  return (
    <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
      <Spinner className="size-8 text-primary" />
    </div>
  )
}
