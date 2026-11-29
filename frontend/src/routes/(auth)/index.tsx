import styles from '#/components/styles/home.module.css'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useUser } from '@clerk/react'
import { ArrowUpRight, Mail, UsersRound } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'

export const Route = createFileRoute('/(auth)/')({ component: Home })
function Account() {
  const { user } = useUser()
  return (
    <p>
      Signed in as{' '}
      {user?.primaryEmailAddress?.emailAddress || user?.fullName || user?.id}.
    </p>
  )
}
function Home() {
  const { isSignedIn } = Route.useRouteContext()
  return (
    <>
      <div className="grid items-center gap-6 py-7 sm:gap-8 md:grid-cols-2 md:gap-12 md:py-12">
        <div>
          <p className="mb-3 text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Wedding administration
          </p>
          <h1 className="mb-4">
            The wedding
            <br />
            <em>register.</em>
          </h1>
          {isSignedIn ? (
            <Account />
          ) : (
            <p className="max-w-sm">
              Manage wedding invitations, guest details, and RSVPs in one place.
            </p>
          )}
          <Link
            className={buttonVariants({ className: 'mt-5' })}
            to={isSignedIn ? '/admin' : '/login'}
          >
            {isSignedIn ? 'Open the register' : 'Sign in to the register'}{' '}
            <ArrowUpRight />
          </Link>
        </div>
        <div className={styles.stationery} aria-hidden="true">
          <div className={styles.envelope}>
            <div className={styles.flap} />
            <span className={styles.seal} />
          </div>
          <div className={styles.invite}>
            <div className={styles.rule}>❦</div>
            <span>The Wedding</span>
            <i>Invitation</i>
            <div className={styles.rule}>✧</div>
          </div>
        </div>
      </div>
      <div className="mb-7 grid divide-y divide-border border-y border-border sm:mb-10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <article className="flex items-start gap-3 py-4 sm:py-5 sm:even:pl-6">
          <UsersRound
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-primary"
          />
          <div>
            <h2>Guest list</h2>
            <p className="mt-1 text-sm">
              View wedding guests and their invitations.
            </p>
          </div>
        </article>
        <article className="flex items-start gap-3 py-4 sm:py-5 sm:even:pl-6">
          <Mail
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 text-primary"
          />
          <div>
            <h2>RSVPs</h2>
            <p className="mt-1 text-sm">
              Review attendance and update guest replies.
            </p>
          </div>
        </article>
      </div>
    </>
  )
}
