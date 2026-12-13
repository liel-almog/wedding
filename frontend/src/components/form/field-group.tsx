import { cn } from 'cn'
import type { ReactNode } from 'react'

export interface FieldGroupProps {
  legend: ReactNode
  children: ReactNode
  className?: string
}

export function FieldGroup({ legend, children, className }: FieldGroupProps) {
  return (
    <fieldset className={cn('grid gap-layout-md', className)}>
      <legend className="text-body font-medium">{legend}</legend>
      {children}
    </fieldset>
  )
}
