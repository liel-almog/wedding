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
  'min-h-11 w-full rounded-field border border-control-border bg-canvas px-layout-sm py-layout-xs text-body aria-invalid:border-danger'

function errorMessage(error?: string | StandardSchemaV1Issue) {
  return typeof error === 'string' ? error : error?.message
}

type ControlOptions = Pick<
  ControlProps<'input' | 'textarea' | 'select'>,
  'name' | 'id' | 'required' | 'aria-describedby' | 'label' | 'description'
>

export function useControl<TValue, TProps extends ControlOptions>(
  props: TProps,
) {
  const field = useFieldContext<TValue>()
  const generatedId = useId()
  const {
    label,
    description,
    id = generatedId,
    'aria-describedby': describedBy,
    ...rest
  } = props

  const { isBlurred, errors, isValidating } = field.state.meta
  const message = isBlurred ? errorMessage(errors[0]) : undefined
  const feedbackId = id + '-feedback'
  const descriptionIds = [
    describedBy,
    message || description ? feedbackId : undefined,
  ]
    .filter(Boolean)
    .join(' ')

  return {
    label,
    rest,
    control: {
      id,
      onBlur: field.handleBlur,
      'aria-required': props.required,
      'aria-invalid': Boolean(message),
      'aria-busy': isValidating,
      'aria-describedby': descriptionIds || undefined,
    },
    feedback: { id: feedbackId, message, description },
  }
}
