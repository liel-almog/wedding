import { Button } from '#/components/ui/button'
import { DebouncedInput } from '#/components/ui/debounced-input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '#/components/ui/input-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import type { GuestListItem } from '#/models/guest/guest-response.model'
import { useAuth } from '@clerk/react'
import { useIsFetching } from '@tanstack/react-query'
import type { Header } from '@tanstack/react-table'
import { useTable } from '@tanstack/react-table'
import { cn } from 'cn'
import { ArrowDown, ArrowUp, ArrowUpDown, SearchIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLayoutEffect, useRef } from 'react'
import { guestListQuery } from '../queries'
import { COLUMN_ID, columns } from './columns'
import type { GuestTableFeatures } from './features'
import { features } from './features'
import { GuestTablePagination } from './pagination'
import { defaultColumnVisibility, GuestTableViewOptions } from './view-options'

const sortIndicators = {
  asc: { Icon: ArrowUp, ariaSort: 'ascending' },
  desc: { Icon: ArrowDown, ariaSort: 'descending' },
  none: { Icon: ArrowUpDown, ariaSort: undefined },
} as const

interface GuestColumnHeaderProps {
  children: ReactNode
  header: Header<GuestTableFeatures, GuestListItem>
}

function GuestColumnHeader({ children, header }: GuestColumnHeaderProps) {
  const { column } = header
  const direction = column.getIsSorted()
  const onSort = column.getCanSort()
    ? column.getToggleSortingHandler()
    : undefined

  const { Icon, ariaSort } = sortIndicators[direction || 'none']
  return (
    <TableHead
      scope="col"
      className={cn(
        'relative py-1 font-semibold whitespace-nowrap after:absolute after:inset-y-0 after:right-0 after:my-auto after:h-5 after:w-px after:bg-ink-muted/50 last:after:hidden',
        column.columnDef.meta?.headerClassName,
      )}
      aria-sort={ariaSort}
    >
      {onSort ? (
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 cursor-pointer gap-2 border-0 px-0 text-foreground transition-colors duration-200 hover:bg-transparent hover:text-muted-foreground dark:hover:bg-transparent motion-reduce:transition-none"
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
    initialState: {
      columnVisibility: defaultColumnVisibility,
    },
    getRowId: (guest) => String(guest.id),
    enableMultiSort: false,
    sortDescFirst: false,
    // Saving a guest refreshes the data, which must not jump back to page one.
    autoResetPageIndex: false,
  })

  const nameColumn = table.getColumn(COLUMN_ID.name)

  const rows = table.getRowModel().rows
  const scrollContainer = useRef<HTMLDivElement>(null)
  const { pageIndex, pageSize } = table.state.pagination
  const { columnFilters } = table.state

  useLayoutEffect(() => {
    if (scrollContainer.current) scrollContainer.current.scrollTop = 0
  }, [pageIndex, pageSize, columnFilters])

  const { sessionId } = useAuth()
  const options = guestListQuery(sessionId)
  const isFetchingGuests = useIsFetching({
    queryKey: options.queryKey,
    exact: true,
  })

  return (
    <div className="flex flex-col gap-4 md:min-h-0">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <InputGroup className="h-11 border-transparent bg-surface-muted hover:border-divider sm:max-w-64 md:h-9">
          <DebouncedInput
            render={<InputGroupInput />}
            type="search"
            aria-label="Filter guests by name"
            placeholder="Search by name"
            className="h-full"
            value={(nameColumn?.getFilterValue() as string | undefined) ?? ''}
            onValueChange={(value) => {
              nameColumn?.setFilterValue(value)
              table.setPageIndex(0)
            }}
          />

          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
        </InputGroup>
        <GuestTableViewOptions table={table} />
      </div>

      <div
        ref={scrollContainer}
        className="overflow-auto rounded-md border md:min-h-40 md:scroll-pt-14 [&>[data-slot=table-container]]:contents"
        role="region"
        aria-labelledby="guest-list"
        tabIndex={0}
      >
        <Table
          className="w-full text-left text-body"
          aria-labelledby="guest-list"
          aria-busy={Boolean(isFetchingGuests)}
        >
          <TableHeader className="bg-canvas text-caption text-status-neutral md:sticky md:top-0 md:z-10">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="bg-surface-muted">
                {group.headers.map((header) => (
                  <GuestColumnHeader key={header.id} header={header}>
                    <table.FlexRender header={header} />
                  </GuestColumnHeader>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={table.getVisibleLeafColumns().length}
                  className="py-6 text-center text-muted-foreground"
                >
                  No guests found.
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && 'selected'}
                className="group/guest border-t border-divider hover:bg-muted/80"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      'py-3 first:font-medium first:wrap-anywhere',
                      cell.column.columnDef.meta?.cellClassName,
                    )}
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {rows.length > 0 && <GuestTablePagination table={table} />}
    </div>
  )
}
