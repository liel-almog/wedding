// data-table-view.tsx — reusable UI shell (zero table-engine generics)
import * as React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface HeaderCell {
  id: string
  content: React.ReactNode
  onClick?: () => void
  className?: string
}

export interface BodyRow {
  id: string
  cells: { id: string; content: React.ReactNode; className?: string }[]
}

interface DataTableViewProps {
  headers: HeaderCell[]
  rows: BodyRow[]
  emptyMessage?: string
  toolbar?: React.ReactNode
  footer?: React.ReactNode
}

export function DataTableView({
  headers,
  rows,
  emptyMessage = 'No results.',
  toolbar,
  footer,
}: DataTableViewProps) {
  return (
    <div className="space-y-3">
      {toolbar}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {headers.map((h) => (
                <TableHead
                  key={h.id}
                  className={h.className}
                  onClick={h.onClick}
                >
                  {h.content}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow key={row.id}>
                  {row.cells.map((cell) => (
                    <TableCell key={cell.id} className={cell.className}>
                      {cell.content}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={headers.length}
                  className="h-24 text-center"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {footer}
    </div>
  )
}
