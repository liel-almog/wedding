import type { StandardSchemaV1Issue } from '@tanstack/react-form'
import { createFormHookContexts } from '@tanstack/react-form'
import { useId } from 'react'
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

// Keep the field value typed without requiring the entire form-specific API.
export type ControlField<T> = Pick<
  ReturnType<typeof useFieldContext<T>>,
  'name' | 'state' | 'handleBlur' | 'handleChange'
> & { form: { state: { submissionAttempts: number } } }

// Will be changed in `https://github.com/liel-almog/wedding/issues/52`, accessability is not a concern right now
export const useFormIds = () => {
  const id = useId()
  const descriptionId = id + '-description'
  const errorId = id + '-error'

  return { id, descriptionId, errorId }
}
