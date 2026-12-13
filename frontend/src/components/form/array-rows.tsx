import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'

type PendingFocus = { kind: 'add' } | { kind: 'remove'; index: number }

const controlSelector = 'input, select, textarea'

export interface ArrayRowsProps {
  legend: ReactNode
  itemLabel: string
  count: number
  onAdd: () => void
  onRemove: (index: number) => void
  maxItems?: number
  addLabel?: string
  children: (index: number) => ReactNode
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function ArrayRows({
  legend,
  itemLabel,
  count,
  onAdd,
  onRemove,
  maxItems,
  addLabel = `Add ${itemLabel}`,
  children,
}: ArrayRowsProps) {
  const containerRef = useRef<HTMLFieldSetElement>(null)
  const pendingFocus = useRef<PendingFocus | null>(null)

  useEffect(() => {
    const pending = pendingFocus.current
    pendingFocus.current = null
    const container = containerRef.current
    if (!pending || !container) return

    const rows = Array.from(
      container.querySelectorAll<HTMLElement>(':scope > [data-array-row]'),
    )
    const target =
      pending.kind === 'add'
        ? rows.at(-1)
        : rows.at(Math.min(pending.index, rows.length - 1))

    if (target) {
      target.querySelector<HTMLElement>(controlSelector)?.focus()
    } else {
      container.querySelector<HTMLElement>(':scope > [data-array-add]')?.focus()
    }
  }, [count])

  const canAdd = maxItems === undefined || count < maxItems

  return (
    <fieldset ref={containerRef} className="grid gap-layout-md">
      <legend className="text-body font-medium">{legend}</legend>
      {Array.from({ length: count }, (_, index) => (
        <fieldset key={index} data-array-row className="grid gap-layout-md">
          <legend className="text-body">
            {capitalise(itemLabel)} {index + 1}
          </legend>
          {children(index)}
          <Button
            type="button"
            variant="ghost"
            className="justify-self-start"
            onClick={() => {
              pendingFocus.current = { kind: 'remove', index }
              onRemove(index)
            }}
          >
            Remove {itemLabel} {index + 1}
          </Button>
        </fieldset>
      ))}
      {canAdd && (
        <Button
          type="button"
          variant="outline"
          data-array-add
          className="justify-self-start"
          onClick={() => {
            pendingFocus.current = { kind: 'add' }
            onAdd()
          }}
        >
          {addLabel}
        </Button>
      )}
    </fieldset>
  )
}
