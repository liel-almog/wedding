import { useSelector } from '@tanstack/react-form'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import { getFirstErrorMessage } from './error-messages'
import { formMessageClass } from './field-styles'
import { useFormContext } from './form-context'

export function FormError() {
  const form = useFormContext()
  const message = useSelector(form.store, (state) =>
    state.submissionAttempts > 0 ? getFirstErrorMessage(state.errors) : '',
  )

  if (message === '') return null
  return (
    <p role="alert" className={cn(formMessageClass, 'text-danger')}>
      {message}
    </p>
  )
}

export interface FormStatusProps {
  message?: ReactNode
}

export function FormStatus({ message }: FormStatusProps) {
  const hasMessage =
    message !== undefined && message !== null && message !== false
  return (
    <div role="status">
      {hasMessage && (
        <p className={cn(formMessageClass, 'text-success')}>{message}</p>
      )}
    </div>
  )
}
