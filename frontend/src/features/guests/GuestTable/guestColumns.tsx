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

const rsvpColors: Record<GuestListItem['rsvp'], string> = {
  [rsvpOptions.AwaitingReply]: 'bg-status-neutral-bg text-status-neutral',
  [rsvpOptions.Attending]: 'bg-success-bg text-success',
  [rsvpOptions.Maybe]: 'bg-warning-bg text-warning',
  [rsvpOptions.Declined]: 'bg-danger-bg text-danger',
  [rsvpOptions.Cancelled]: 'bg-primary-subtle text-primary-deep',
}

interface RsvpBadgeProps {
  status: GuestListItem['rsvp']
}

function RsvpBadge({ status }: RsvpBadgeProps) {
  return (
    <Badge variant="ghost" className={rsvpColors[status]}>
      {rsvpLabels[status]}
    </Badge>
  )
}

export const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})
const helper = createColumnHelper<typeof features, GuestListItem>()
export const columns = helper.columns([
  helper.accessor((guest) => `${guest.firstName} ${guest.lastName}`, {
    id: 'name',
    header: 'Name',
    sortFn: (a, b) =>
      a.original.lastName.localeCompare(b.original.lastName) ||
      a.original.firstName.localeCompare(b.original.firstName),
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
    cell: ({ getValue }) => {
      const side = getValue()
      const colors =
        side === affiliationOptions.Groom
          ? 'bg-side-groom-bg text-side-groom'
          : side === affiliationOptions.Bride
            ? 'bg-side-bride-bg text-side-bride'
            : 'bg-status-neutral-bg text-status-neutral'
      return (
        <Badge variant="ghost" className={`capitalize ${colors}`}>
          {side}
        </Badge>
      )
    },
  }),
  helper.accessor('language', {
    header: 'Language',
    enableSorting: false,
    cell: ({ getValue }) => <span className="capitalize">{getValue()}</span>,
  }),
])
