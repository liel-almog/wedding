import styles from './HomePage.module.css'
import { Link } from '@tanstack/react-router'
import { useUser, useAuth } from '@clerk/react'
import { ArrowRight, Mail } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'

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
  const { isSignedIn } = useAuth()

  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className="text-center">
        <h1 id="home-title" className="mb-4 sm:text-display-hero">
          The wedding register.
        </h1>
        {isSignedIn ? (
          <Account />
        ) : (
          <p className="mx-auto max-w-sm text-pretty">
            Manage wedding invitations, guest details, and RSVPs in one place.
          </p>
        )}
        <Link
          className={buttonVariants({ className: 'mt-6' })}
          to={isSignedIn ? '/admin' : '/login'}
        >
          {isSignedIn ? 'Open the register' : 'Sign in to the register'}
          <ArrowRight />
        </Link>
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
    </section>
  )
}
