import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { RefreshCw } from 'lucide-react'
import { GuestTable } from '#/features/guests/GuestTable/GuestTable'
import { Button, buttonVariants } from '#/components/ui/button'
import { Spinner } from '#/components/ui/spinner'
import { guestListQuery } from '#/features/guests/queries'
import { AuthError } from '#/services/index.service'

export function AdminPage() {
  const { sessionId } = useAuth()
  const { data, error, isPending, isFetching, refetch } = useQuery(
    guestListQuery(sessionId),
  )
  const authError = data instanceof AuthError ? data : null
  const guests = Array.isArray(data) ? data : undefined
  return (
    <section className="mx-auto max-w-[57rem] py-[clamp(2rem,5vw,var(--spacing-layout-xxl))]">
      <header className="mb-layout-lg flex flex-wrap items-center justify-between gap-layout-md">
        <h1 id="guest-list">Guest list</h1>
        <div className="flex flex-wrap gap-layout-xs">
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? <Spinner /> : <RefreshCw aria-hidden />}
            Refresh
          </Button>
          <Link to="/guests/new" className={buttonVariants()}>
            Add guest
          </Link>
        </div>
      </header>

      {(error || authError) && (
        <p role="alert" className="mb-layout-md text-danger">
          {error?.message ?? authError?.message}{' '}
          {guests && 'Showing the last loaded list.'}
        </p>
      )}

      {isPending && <p role="status">Loading guests…</p>}
      {guests?.length === 0 && <p role="status">No guests yet.</p>}
      {guests && guests.length > 0 && (
        <GuestTable guests={guests} isFetching={isFetching} />
      )}
    </section>
  )
}
