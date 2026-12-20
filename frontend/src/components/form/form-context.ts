import { createFormHookContexts } from '@tanstack/react-form'
import { useId } from 'react'
import type {
  AnyFieldApi,
  AnyFieldMeta,
  StandardSchemaV1Issue,
} from '@tanstack/react-form'
import type { ComponentProps, ElementType } from 'react'

export const { fieldContext, formContext } = createFormHookContexts()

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
  field: Pick<AnyFieldApi, 'name' | 'handleBlur'> & {
    state: {
      value: T
      meta: Pick<AnyFieldMeta, 'isTouched' | 'isValidating' | 'errors'>
    }
    handleChange: (value: T) => void
  }
  label: string
  description?: string
}

export const inputClass =
  'min-h-11 w-full rounded-field border border-control-border bg-canvas px-layout-sm py-layout-xs text-body aria-invalid:border-danger'

function errorMessage(error?: string | StandardSchemaV1Issue) {
  return typeof error === 'string' ? error : error?.message
}

type ControlOptions = Pick<
  ComponentProps<'input' | 'textarea' | 'select'>,
  'name' | 'id' | 'required' | 'aria-describedby'
>

export function useControl<TValue, TProps extends ControlOptions>(
  props: TProps & FieldProps<TValue>,
) {
  const generatedId = useId()
  const {
    field,
    label,
    description,
    id = generatedId,
    name = field.name,
    'aria-describedby': describedBy,
    ...rest
  } = props

  const { isTouched, errors, isValidating } = field.state.meta
  const message = isTouched ? errorMessage(errors[0]) : undefined
  const feedbackId = id + '-feedback'
  const descriptionIds = [
    describedBy,
    message || description ? feedbackId : undefined,
  ]
    .filter(Boolean)
    .join(' ')

  return {
    field,
    label,
    rest,
    control: {
      id,
      name,
      onBlur: field.handleBlur,
      'aria-required': props.required,
      'aria-invalid': Boolean(message),
      'aria-busy': isValidating,
      'aria-describedby': descriptionIds || undefined,
    },
    feedback: { id: feedbackId, message, description },
  }
}
