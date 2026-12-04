import { useUser } from '@clerk/react'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { InfoCard } from '#/components/ui/InfoCard'
import { adminShortcuts } from './adminShortcuts'

export function AdminHomePage() {
  const { user } = useUser()

  return (
    <section className="mx-auto max-w-[30rem] py-[clamp(2.5rem,7vw,var(--spacing-layout-section))]">
      <h1>{user?.firstName ? `Hi, ${user.firstName}` : 'Welcome back'}</h1>
      <p className="mt-2">Here’s your wedding register.</p>
      <div className="mt-8 grid gap-4">
        {adminShortcuts.map(({ action, to, ...card }) => (
          <InfoCard key={to} {...card}>
            <Link
              className={buttonVariants({ className: 'mt-5 w-full sm:w-auto' })}
              to={to}
            >
              {action}
              <ArrowRight aria-hidden="true" />
            </Link>
          </InfoCard>
        ))}
      </div>
    </section>
  )
}
