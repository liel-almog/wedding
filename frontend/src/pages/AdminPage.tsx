import { Link } from '@tanstack/react-router'
import { buttonVariants } from '#/components/ui/button'

export function AdminPage() {
  return (
    <section className="mx-auto max-w-[57rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <h1>Guest list</h1>

      <p className="mt-2 mb-8 text-body">
        Review invitations and manage wedding replies.
      </p>

      <Link to="/guests/new" className={buttonVariants()}>
        Add guest
      </Link>
    </section>
  )
}
