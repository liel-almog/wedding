import { useSelector } from '@tanstack/react-form'
import { useId } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { getFirstErrorMessage } from './error-messages'
import {
  fieldClass,
  fieldDescriptionClass,
  fieldErrorClass,
} from './field-styles'
import { useFieldContext } from './form-context'

export type FormTextValue = string | null | undefined

export interface FieldControlProps {
  id: string
  name: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
  'aria-required': true | undefined
  'aria-busy': true | undefined
  onBlur: () => void
}

export interface UseFieldControlOptions {
  required?: boolean
  hasDescription?: boolean
}

export interface FieldControl {
  props: FieldControlProps
  ids: { control: string; description: string; error: string }
  errorMessage: string
}

export function useFieldControl(
  options: UseFieldControlOptions = {},
): FieldControl {
  const { required = false, hasDescription = false } = options
  const field = useFieldContext<unknown>()
  const baseId = useId()
  const ids = {
    control: `${baseId}-control`,
    description: `${baseId}-description`,
    error: `${baseId}-error`,
  }

  const message = useSelector(field.store, (state) =>
    getFirstErrorMessage(state.meta.errors),
  )
  const isBlurred = useSelector(field.store, (state) => state.meta.isBlurred)
  const isValidating = useSelector(
    field.store,
    (state) => state.meta.isValidating,
  )
  const attempted = useSelector(
    field.form.store,
    (state) => state.submissionAttempts > 0,
  )

  const errorMessage = isBlurred || attempted ? message : ''
  const hasError = errorMessage !== ''
  const describedBy = hasError
    ? ids.error
    : hasDescription
      ? ids.description
      : undefined

  return {
    props: {
      id: ids.control,
      name: field.name,
      'aria-invalid': hasError ? true : undefined,
      'aria-describedby': describedBy,
      'aria-required': required ? true : undefined,
      'aria-busy': isValidating ? true : undefined,
      onBlur: field.handleBlur,
    },
    ids,
    errorMessage,
  }
}

export interface FieldErrorProps {
  id: string
  message: string
}

export function FieldError({
  id,
  message,
}: FieldErrorProps): ReactElement | null {
  if (message === '') return null
  return (
    <p id={id} dir="auto" className={fieldErrorClass}>
      {message}
    </p>
  )
}

export interface FieldShellProps {
  label: ReactNode
  description?: ReactNode
  required?: boolean
  children: (control: FieldControlProps) => ReactNode
}

export function FieldShell({
  label,
  description,
  required,
  children,
}: FieldShellProps): ReactElement {
  const hasDescription = description !== undefined && description !== null
  const { props, ids, errorMessage } = useFieldControl({
    required,
    hasDescription,
  })

  return (
    <div className={fieldClass}>
      <label htmlFor={ids.control}>{label}</label>
      {children(props)}
      {errorMessage === '' ? (
        hasDescription ? (
          <p id={ids.description} className={fieldDescriptionClass}>
            {description}
          </p>
        ) : null
      ) : (
        <FieldError id={ids.error} message={errorMessage} />
      )}
    </div>
  )
}
