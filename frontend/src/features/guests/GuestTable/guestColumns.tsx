import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
} from '@tanstack/react-table'
import { Badge } from '#/components/ui/badge'
import type { GuestListItem } from '#/models/guest.model'
import {
  affiliationOptions,
  rsvpLabels,
  rsvpOptions,
} from '#/models/guest.model'

type GuestName = Pick<GuestListItem, 'firstName' | 'lastName'>

export function guestName({ firstName, lastName }: GuestName) {
  return lastName ? `${firstName} ${lastName}` : firstName
}

const rsvpColors: Record<GuestListItem['rsvp'], string> = {
  [rsvpOptions.AwaitingReply]: 'bg-status-neutral-bg text-status-neutral',
  [rsvpOptions.Attending]: 'bg-success-bg text-success',
  [rsvpOptions.Maybe]: 'bg-warning-bg text-warning',
  [rsvpOptions.Declined]: 'bg-danger-bg text-danger',
  [rsvpOptions.Cancelled]: 'bg-primary-subtle text-primary-deep',
}

const affiliationColors: Record<GuestListItem['affiliation'], string> = {
  [affiliationOptions.Groom]: 'bg-side-groom-bg text-side-groom',
  [affiliationOptions.Bride]: 'bg-side-bride-bg text-side-bride',
  [affiliationOptions.Both]: 'bg-status-neutral-bg text-status-neutral',
}

const badgeSize = 'h-6 px-2.5 text-sm'

interface AffiliationBadgeProps {
  side: GuestListItem['affiliation']
}

function AffiliationBadge({ side }: AffiliationBadgeProps) {
  return (
    <Badge
      variant="ghost"
      className={`${badgeSize} capitalize ${affiliationColors[side]}`}
    >
      {side}
    </Badge>
  )
}

interface RsvpBadgeProps {
  status: GuestListItem['rsvp']
}

function RsvpBadge({ status }: RsvpBadgeProps) {
  return (
    <Badge variant="ghost" className={`${badgeSize} ${rsvpColors[status]}`}>
      {rsvpLabels[status]}
    </Badge>
  )
}

function compareGuestNames(a: GuestListItem, b: GuestListItem) {
  return (
    (a.lastName || a.firstName).localeCompare(b.lastName || b.firstName) ||
    a.firstName.localeCompare(b.firstName)
  )
}

export const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})
const helper = createColumnHelper<typeof features, GuestListItem>()
export const columns = helper.columns([
  helper.accessor(guestName, {
    id: 'name',
    header: 'Name',
    sortFn: (a, b) => compareGuestNames(a.original, b.original),
    cell: ({ getValue }) => <bdi>{getValue()}</bdi>,
  }),
  helper.accessor('rsvp', {
    header: 'RSVP status',
    sortFn: sortFn_text,
    cell: ({ getValue }) => <RsvpBadge status={getValue()} />,
  }),
  helper.accessor('affiliation', {
    header: 'Side',
    enableSorting: false,
    cell: ({ getValue }) => <AffiliationBadge side={getValue()} />,
  }),
  helper.accessor('language', {
    header: 'Language',
    enableSorting: false,
    cell: ({ getValue }) => <span className="capitalize">{getValue()}</span>,
  }),
])
