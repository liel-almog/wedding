import { useTable } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { SortDirection } from '@tanstack/react-table'
import type { ReactNode, MouseEventHandler } from 'react'
import { Button } from '#/components/ui/button'
import type { GuestListItem } from '#/models/guest.model'
import { features, columns } from './guestColumns'

const sortIndicators = {
  asc: { Icon: ArrowUp, ariaSort: 'ascending' },
  desc: { Icon: ArrowDown, ariaSort: 'descending' },
  none: { Icon: ArrowUpDown, ariaSort: undefined },
} as const

interface GuestColumnHeaderProps {
  children: ReactNode
  direction: false | SortDirection
  onSort?: MouseEventHandler<HTMLButtonElement>
}

function GuestColumnHeader({
  children,
  direction,
  onSort,
}: GuestColumnHeaderProps) {
  const { Icon, ariaSort } = sortIndicators[direction || 'none']
  return (
    <th
      scope="col"
      className="px-layout-sm py-1 sm:px-layout-md font-semibold whitespace-nowrap"
      aria-sort={ariaSort}
    >
      {onSort ? (
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 cursor-pointer gap-2"
          onClick={onSort}
        >
          {children}
          <Icon className="size-4" aria-hidden />
        </Button>
      ) : (
        children
      )}
    </th>
  )
}

interface GuestTableProps {
  guests: GuestListItem[]
  isFetching: boolean
}

export function GuestTable({ guests, isFetching }: GuestTableProps) {
  const table = useTable({
    features,
    columns,
    data: guests,
    getRowId: (guest) => String(guest.id),
    enableMultiSort: false,
    sortDescFirst: false,
  })

  return (
    <div
      className="overflow-x-auto rounded-panel border border-divider shadow-panel"
      role="region"
      aria-labelledby="guest-list"
      tabIndex={0}
    >
      <table
        className="w-full min-w-[36rem] text-left text-body"
        aria-labelledby="guest-list"
        aria-busy={isFetching}
      >
        <thead className="bg-surface-muted text-caption text-status-neutral">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <GuestColumnHeader
                  key={header.id}
                  direction={header.column.getIsSorted()}
                  onSort={
                    header.column.getCanSort()
                      ? header.column.getToggleSortingHandler()
                      : undefined
                  }
                >
                  <table.FlexRender header={header} />
                </GuestColumnHeader>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-t border-divider">
              {row.getAllCells().map((cell) => (
                <td
                  key={cell.id}
                  className="px-layout-sm py-3 sm:px-layout-md first:font-medium first:wrap-anywhere"
                >
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
