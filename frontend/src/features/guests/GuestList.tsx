import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { RefreshCw, Users } from 'lucide-react'
import { GuestTable } from './GuestTable/GuestTable'
import { Button, buttonVariants } from '#/components/ui/button'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Spinner } from '#/components/ui/spinner'
import { guestListQuery } from './queries'

export function GuestList() {
  const { sessionId } = useAuth()
  const {
    data: guests,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useQuery(guestListQuery(sessionId))
  return (
    <>
      <header className="mb-layout-lg flex flex-wrap items-center justify-between gap-layout-md">
        <h1 id="guest-list">Guest list</h1>
        <div className="flex flex-wrap gap-layout-xs">
          <Button
            variant="outline"
            disabled={!sessionId || isFetching}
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

      {error && (
        <p role="alert" className="mb-layout-md text-danger">
          {error.message} {!!guests?.length && 'Showing the last loaded list.'}
        </p>
      )}

      {isLoading && <p role="status">Loading guests…</p>}
      {guests?.length === 0 && (
        <Empty role="status" className="border border-divider">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-surface-muted text-ink-muted"
            >
              <Users aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-body">No guests yet.</EmptyTitle>
          </EmptyHeader>
        </Empty>
      )}
      {guests && guests.length > 0 && (
        <GuestTable guests={guests} isFetching={isFetching} />
      )}
    </>
  )
}
