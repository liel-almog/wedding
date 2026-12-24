import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import type { GuestListItem } from '#/models/guest.model'
import type { ReactTable } from '@tanstack/react-table'
import { SettingsIcon } from 'lucide-react'
import type { GuestTableFeatures } from './features'
import { Button } from '#/components/ui/button'
import { COLUMN_ID } from './columns'
import type { ColumnVisibility } from './columns'

interface GuestTableViewOptionsProps {
  table: ReactTable<GuestTableFeatures, GuestListItem>
}

export const defaultColumnVisibility = {
  [COLUMN_ID.notes]: false,
  [COLUMN_ID.allergies]: false,
} satisfies ColumnVisibility

export function GuestTableViewOptions({ table }: GuestTableViewOptionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Show or hide columns"
        render={
          <Button variant="outline" size="icon" className="size-11 md:size-9" />
        }
      >
        <SettingsIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        aria-label="Guest columns"
        className="w-48"
      >
        {table
          .getAllLeafColumns()
          .filter((column) => column.getCanHide())
          .map((column) => {
            const header = column.columnDef.header
            return (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="min-h-11 md:min-h-8"
                checked={column.getIsVisible()}
                onCheckedChange={(checked) => column.toggleVisibility(checked)}
              >
                {column.id === COLUMN_ID.rowNumber
                  ? 'Row number'
                  : typeof header === 'string'
                    ? header
                    : column.id}
              </DropdownMenuCheckboxItem>
            )
          })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
