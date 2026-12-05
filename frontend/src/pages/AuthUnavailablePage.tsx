import { CircleAlert, RotateCw } from 'lucide-react'
import { Button } from '#/components/ui/button'

export function AuthUnavailablePage() {
  return (
    <section
      role="alert"
      className="mx-auto my-12 flex max-w-md flex-col items-center rounded-panel border border-divider bg-canvas px-6 py-10 text-center shadow-panel"
    >
      <span className="grid size-12 place-items-center rounded-field bg-primary-subtle text-primary-deep">
        <CircleAlert aria-hidden="true" className="size-6" />
      </span>
      <h1 className="mt-4 text-sub-heading">Something went wrong</h1>
      <p className="mt-2 text-pretty text-ink-muted">
        We couldn’t reach the sign-in service. Check your connection and try
        again.
      </p>
      <Button className="mt-6" onClick={() => window.location.reload()}>
        <RotateCw aria-hidden="true" />
        Try again
      </Button>
    </section>
  )
}
