import { rsvpLabels } from '#/models/guest/guest-options.model'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { createColumnHelper, sortFn_text } from '@tanstack/react-table'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import type { GuestTableFeatures } from './features'
import { AffiliationBadge } from './AffiliationBadge'
import { RsvpBadge } from './RsvpBadge'
import { GuestActions } from './GuestActions'

export const COLUMN_ID = {
  rowNumber: 'rowNumber',
  name: 'name',
  phoneNumber: 'phoneNumber',
  rsvp: 'rsvp',
  affiliation: 'affiliation',
  language: 'language',
  plusOneAllowed: 'plusOneAllowed',
  notes: 'notes',
  allergies: 'allergies',
  actions: 'actions',
} as const

export type ColumnId = (typeof COLUMN_ID)[keyof typeof COLUMN_ID]
export type ColumnVisibility = Partial<Record<ColumnId, boolean>>

function compareGuestNames(a: GuestListItem, b: GuestListItem) {
  return (
    (a.lastName || a.firstName).localeCompare(b.lastName || b.firstName) ||
    a.firstName.localeCompare(b.firstName)
  )
}

function formatPhoneNumber(phoneNumber: string) {
  return (
    parsePhoneNumberFromString(phoneNumber)?.formatNational() ?? phoneNumber
  )
}

const helper = createColumnHelper<GuestTableFeatures, GuestListItem>()
export const columns = helper.columns([
  helper.display({
    id: COLUMN_ID.rowNumber,
    enableHiding: false,
    header: '#',
    meta: { displayName: 'Row number' },
    cell: ({ row }) => row.getDisplayIndex() + 1,
  }),
  helper.accessor('fullName', {
    id: COLUMN_ID.name,
    enableHiding: false,
    header: 'Name',
    sortFn: (a, b) => compareGuestNames(a.original, b.original),
    cell: ({ getValue }) => (
      <bdi className="whitespace-nowrap">{getValue()}</bdi>
    ),
  }),
  helper.accessor(COLUMN_ID.phoneNumber, {
    header: 'Phone number',
    enableSorting: false,
    meta: { searchValue: (guest) => formatPhoneNumber(guest.phoneNumber) },
    cell: ({ getValue }) => (
      <bdi dir="ltr" className="whitespace-nowrap">
        {formatPhoneNumber(getValue())}
      </bdi>
    ),
  }),
  helper.accessor(COLUMN_ID.rsvp, {
    header: 'RSVP status',
    meta: { searchValue: (guest) => rsvpLabels[guest.rsvp] },
    sortFn: sortFn_text,
    cell: ({ getValue }) => <RsvpBadge status={getValue()} />,
  }),
  helper.accessor(COLUMN_ID.affiliation, {
    header: 'Side',
    enableSorting: true,
    cell: ({ getValue }) => <AffiliationBadge side={getValue()} />,
  }),
  helper.accessor(COLUMN_ID.language, {
    header: 'Language',
    enableSorting: false,
    cell: ({ getValue }) => <span className="capitalize">{getValue()}</span>,
  }),
  helper.accessor(COLUMN_ID.plusOneAllowed, {
    header: 'Plus one allowed',
    enableSorting: true,
    cell: ({ getValue }) => (
      <div className="text-left">{getValue() ? 'Yes' : 'No'}</div>
    ),
  }),
  helper.accessor(COLUMN_ID.notes, {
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
  helper.accessor(COLUMN_ID.allergies, {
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
    id: COLUMN_ID.actions,
    enableHiding: false,
    meta: {
      headerClassName: 'w-px px-1',
      cellClassName:
        'sticky right-0 w-px bg-canvas px-1 py-1 max-md:pl-6 max-md:mask-l-from-[calc(100%-1.5rem)] inset-shadow-[0_0_0_100vmax] inset-shadow-transparent transition-shadow group-hover/guest:inset-shadow-muted/80 group-has-aria-expanded/guest:inset-shadow-muted/50',
    },
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <GuestActions guest={row.original} />,
  }),
])
