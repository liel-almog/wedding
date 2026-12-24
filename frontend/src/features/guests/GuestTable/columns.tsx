import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import type { GuestListItem } from '#/models/guest.model'
import {
  affiliationOptions,
  rsvpLabels,
  rsvpOptions,
} from '#/models/guest.model'
import {
  createColumnHelper,
  filterFn_includesString,
  sortFn_text,
} from '@tanstack/react-table'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import { Ellipsis } from 'lucide-react'
import type { GuestTableFeatures } from './features'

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

const helper = createColumnHelper<GuestTableFeatures, GuestListItem>()
export const columns = helper.columns([
  helper.display({
    id: 'rowNumber',
    header: '#',
    cell: ({ row }) => row.getDisplayIndex() + 1,
  }),
  helper.accessor(guestName, {
    id: 'name',
    filterFn: filterFn_includesString,
    header: 'Name',
    sortFn: (a, b) => compareGuestNames(a.original, b.original),
    cell: ({ getValue }) => (
      <bdi className="whitespace-nowrap">{getValue()}</bdi>
    ),
  }),
  helper.accessor('phoneNumber', {
    header: 'Phone number',
    enableSorting: false,
    cell: ({ getValue }) => {
      const phoneNumber = parsePhoneNumberFromString(getValue())
      const formattedNumber = phoneNumber?.formatNational()

      return (
        <bdi dir="ltr" className="whitespace-nowrap">
          {formattedNumber}
        </bdi>
      )
    },
  }),
  helper.accessor('rsvp', {
    header: 'RSVP status',
    sortFn: sortFn_text,
    cell: ({ getValue }) => <RsvpBadge status={getValue()} />,
  }),
  helper.accessor('affiliation', {
    header: 'Side',
    enableSorting: true,
    cell: ({ getValue }) => <AffiliationBadge side={getValue()} />,
  }),
  helper.accessor('language', {
    header: 'Language',
    enableSorting: false,
    cell: ({ getValue }) => <span className="capitalize">{getValue()}</span>,
  }),
  helper.accessor('plusOneAllowed', {
    header: 'Plus one allowed',
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-left">{getValue() ? 'Yes' : 'No'}</div>
    ),
  }),
  helper.accessor('notes', {
    header: 'Notes',
    enableSorting: false,
    cell: ({ getValue }) => (
      <div
        dir="auto"
        className="min-w-40 max-w-64 whitespace-pre-wrap wrap-anywhere"
      >
        {getValue() || '-'}
      </div>
    ),
  }),
  helper.accessor('allergies', {
    header: 'Allergies',
    enableSorting: false,
    cell: ({ getValue }) => (
      <div
        dir="auto"
        className="min-w-40 max-w-64 whitespace-pre-wrap wrap-anywhere"
      >
        {getValue() || '-'}
      </div>
    ),
  }),
  helper.display({
    id: 'actions',
    meta: {
      headerClassName: 'w-px px-1',
      cellClassName:
        'sticky right-0 w-px bg-canvas px-1 py-1 inset-shadow-[0_0_0_100vmax] inset-shadow-transparent transition-shadow group-hover/guest:inset-shadow-muted/80 group-has-aria-expanded/guest:inset-shadow-muted/50',
    },
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => {
      const guestFullName = row.getValue<string>('name')

      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${guestFullName}`}
            render={<Button variant="ghost" size="icon" className="size-11" />}
          >
            <Ellipsis aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <bdi>{guestFullName}</bdi>
              </DropdownMenuLabel>
              <DropdownMenuItem disabled>Actions coming soon</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  }),
])
