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
import type { Maybe } from '#/types/utils'

interface GuestListHeaderProps {
  sessionId: Maybe<string>
  isFetching: boolean
  refetch: () => void
}

const GuestListHeader = ({
  sessionId,
  isFetching,
  refetch,
}: GuestListHeaderProps) => {
  return (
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
  )
}

export function GuestList() {
  const { sessionId } = useAuth()
  const {
    data: guests,
    error,
    isFetching,
    refetch,
    isError,
  } = useQuery(guestListQuery(sessionId))

  if (isError) {
    return (
      <>
        <GuestListHeader
          sessionId={sessionId}
          isFetching={isFetching}
          refetch={refetch}
        />
        <div className="flex min-h-48 items-center justify-center rounded-panel border border-divider bg-surface-muted p-layout-lg text-center">
          <p role="alert" className="max-w-md text-body text-danger">
            {error.message}
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <GuestListHeader
        sessionId={sessionId}
        isFetching={isFetching}
        refetch={refetch}
      />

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
