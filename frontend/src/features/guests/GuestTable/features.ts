import type { GuestListItem } from '#/models/guest/guest-response.model'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { FilterFn } from '@tanstack/react-table'
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table'

interface GuestColumnMeta {
  headerClassName?: string
  cellClassName?: string
  displayName?: string
  // Text to search when it differs from the column's value.
  searchValue?: (guest: GuestListItem) => string
}

const fuzzy: FilterFn<any, GuestListItem> = (row, columnId, value: string) => {
  const meta: GuestColumnMeta | undefined =
    row.table.getColumn(columnId)?.columnDef.meta
  const text = meta?.searchValue?.(row.original) ?? row.getValue(columnId) ?? ''

  return rankItem(text, value.trim()).passed
}

export const features = tableFeatures({
  columnMeta: metaHelper<GuestColumnMeta>(),
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { fuzzy },
})

export type GuestTableFeatures = typeof features
