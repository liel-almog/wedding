import { Button } from '#/components/ui/button'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { useRouter } from '@tanstack/react-router'

export function EditGuestErrorPage({ error }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <section className="mx-auto flex max-w-[42rem] flex-col gap-layout-lg py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <h1>Edit guest</h1>
      <div className="flex min-h-48 flex-col items-center justify-center gap-layout-md rounded-panel border border-divider bg-surface-muted p-layout-lg text-center">
        <p role="alert" className="max-w-md text-body text-danger">
          {error instanceof Error
            ? error.message
            : 'Could not load the guest. Please try again.'}
        </p>
        <Button
          variant="outline"
          className="min-h-11"
          onClick={() => void router.invalidate()}
        >
          Try again
        </Button>
      </div>
    </section>
  )
}
