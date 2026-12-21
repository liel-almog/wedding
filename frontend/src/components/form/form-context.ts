import { createFormHookContexts } from '@tanstack/react-form'
import { useId } from 'react'
import type { StandardSchemaV1Issue } from '@tanstack/react-form'
import type { ComponentProps, ElementType } from 'react'

export const { fieldContext, formContext, useFieldContext } =
  createFormHookContexts()

// TanStack owns the current value and initial defaults.
export type ControlProps<
  TControl extends ElementType,
  TExcluded extends string = never,
> = Omit<
  ComponentProps<TControl>,
  | TExcluded
  | 'checked'
  | 'defaultChecked'
  | 'value'
  | 'defaultValue'
  | 'children'
> & {
  label: string
  description?: string
}

export const inputClass =
  'min-h-11 w-full rounded-field border border-control-border bg-canvas px-layout-sm py-layout-xs text-body aria-invalid:not-focus-visible:ring-0'

export function fieldErrors(
  errors: Array<string | StandardSchemaV1Issue | undefined>,
) {
  return errors.map((error) =>
    typeof error === 'string' ? { message: error } : error,
  )
}
