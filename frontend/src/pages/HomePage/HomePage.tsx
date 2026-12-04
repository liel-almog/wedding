import { Link } from '@tanstack/react-router'
import { ClerkLoaded, ClerkLoading, Show, useUser } from '@clerk/react'
import { ArrowRight, Mail } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { ClerkStatusNotice } from '#/components/auth/ClerkStatusNotice'

function Account() {
  const { user } = useUser()
  return (
    <p>
      Signed in as{' '}
      {user?.primaryEmailAddress?.emailAddress || user?.fullName || user?.id}.
    </p>
  )
}

export function HomePage() {
  return (
    <section
      className="mx-auto max-w-[30rem] py-[clamp(2.5rem,7vw,var(--spacing-layout-section))]"
      aria-label="Wedding register"
    >
      <ClerkLoading>
        <div className="flex justify-center">
          <span
            aria-hidden="true"
            className={buttonVariants({
              variant: 'ghost',
              className: 'w-56 bg-surface-muted motion-safe:animate-pulse',
            })}
          />
        </div>
      </ClerkLoading>
      <ClerkStatusNotice />
      <ClerkLoaded>
        <div className="text-center">
          <h1 className="mb-4 sm:text-display-hero">The wedding register.</h1>
          <Show when="signed-out">
            <p className="mx-auto max-w-sm text-pretty">
              Manage wedding invitations, guest details, and RSVPs in one place.
            </p>
            <Link className={buttonVariants({ className: 'mt-6' })} to="/login">
              Sign in to the register
              <ArrowRight />
            </Link>
          </Show>
          <Show when="signed-in">
            <Account />
            <Link className={buttonVariants({ className: 'mt-6' })} to="/admin">
              Open the register
              <ArrowRight />
            </Link>
          </Show>
        </div>
        <article className="mt-8 flex items-start gap-4 rounded-panel border border-divider bg-canvas p-5 shadow-panel sm:p-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-field bg-primary-subtle text-primary-deep">
            <Mail aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="font-sans text-feature-title">RSVPs</h2>
            <p className="mt-1 text-caption">
              Review attendance and update guest replies.
            </p>
          </div>
        </article>
      </ClerkLoaded>
    </section>
  )
}
