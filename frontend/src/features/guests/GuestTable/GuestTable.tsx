import { Button } from '#/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import type { GuestListItem } from '#/models/guest.model'
import { useAuth } from '@clerk/react'
import { useIsFetching } from '@tanstack/react-query'
import type { SortDirection } from '@tanstack/react-table'
import { useTable } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { MouseEventHandler, ReactNode } from 'react'
import { guestListQuery } from '../queries'
import { columns } from './columns'
import { features } from './features'
import { GuestTablePagination } from './pagination'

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
    <TableHead
      scope="col"
      className="px-layout-sm py-1 sm:px-layout-md font-semibold whitespace-nowrap"
      aria-sort={ariaSort}
    >
      {onSort ? (
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 cursor-pointer gap-2 px-2 -ml-2 border-0"
          onClick={onSort}
        >
          {children}
          <Icon className="size-4" aria-hidden />
        </Button>
      ) : (
        children
      )}
    </TableHead>
  )
}

interface GuestTableProps {
  data: GuestListItem[]
}

export function GuestTable({ data }: GuestTableProps) {
  const table = useTable({
    features,
    columns,
    data,
    getRowId: (guest) => String(guest.id),
    enableMultiSort: false,
    sortDescFirst: false,
  })

  const { sessionId } = useAuth()
  const options = guestListQuery(sessionId)
  const isFetchingGuests = useIsFetching({
    queryKey: options.queryKey,
    exact: true,
  })

  return (
    <div className="flex flex-col gap-4">
      <div
        // className="overflow-x-auto rounded-panel border border-divider shadow-panel"
        className="overflow-hidden rounded-md border"
        role="region"
        aria-labelledby="guest-list"
        tabIndex={0}
      >
        <Table
          className="w-full min-w-[36rem] text-left text-body"
          aria-labelledby="guest-list"
          aria-busy={Boolean(isFetchingGuests)}
        >
          <TableHeader className="bg-surface-muted text-caption text-status-neutral">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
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
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className="border-t border-divider"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="px-layout-sm py-3 sm:px-layout-md first:font-medium first:wrap-anywhere"
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <GuestTablePagination table={table} />
    </div>
  )
}
