import { createFormHookContexts } from '@tanstack/react-form'
import { useId } from 'react'
import type { AriaAttributes, ComponentProps, ElementType } from 'react'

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
>

export interface FieldProps<T> {
  field: {
    state: { value: T }
    handleChange: (value: T) => void
  }
  label: string
  description?: string
}

export const inputClass =
  'min-h-11 w-full rounded-field border border-control-border bg-canvas px-layout-sm py-layout-xs text-body aria-invalid:border-danger'

function errorMessage(error: unknown) {
  if (typeof error === 'string') return error
  if (!error || typeof error !== 'object' || !('message' in error)) return
  if (typeof error.message === 'string') return error.message
}

interface ControlOptions extends AriaAttributes {
  name?: string
  id?: string
  required?: boolean
  description?: string
}

export function useControl(props: ControlOptions) {
  const { id, required, description, name } = props
  const generatedId = useId()
  const field = useFieldContext<unknown>()
  const { isTouched, errors, isValidating } = field.state.meta
  const message = isTouched ? errorMessage(errors[0]) : undefined
  const controlId = id ?? generatedId
  const feedbackId = controlId + '-feedback'

  const describedBy = [
    props['aria-describedby'],
    message || description ? feedbackId : undefined,
  ]
    .filter(Boolean)
    .join(' ')

  return {
    control: {
      id: controlId,
      name: name ?? field.name,
      onBlur: field.handleBlur,
      'aria-required': props['aria-required'] ?? required,
      'aria-invalid': props['aria-invalid'] ?? Boolean(message),
      'aria-busy': props['aria-busy'] ?? isValidating,
      'aria-describedby': describedBy || undefined,
    },
    feedback: { id: feedbackId, message, description },
  }
}
