import { Link } from '@tanstack/react-router'
import { buttonVariants } from '#/components/ui/button'

export function NotFoundPage() {
  return (
    <section className="space-y-5 py-12">
      <h1>Page unavailable</h1>
      <Link to="/" className={buttonVariants({ variant: 'outline' })}>
        Return home
      </Link>
    </section>
  )
}
