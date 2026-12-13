import { useSelector } from '@tanstack/react-form'
import { cn } from 'cn'
import { useEffect, useRef } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { focusFirstInvalidField } from './focus-first-invalid'
import { useFormContext } from './form-context'
import { applyServerErrors, clearServerErrors } from './server-errors'

export interface FormElementProps {
  className?: string
  children: ReactNode
}

export function FormElement({ className, children }: FormElementProps) {
  const form = useFormContext()
  const formRef = useRef<HTMLFormElement>(null)
  const attempts = useSelector(form.store, (state) => state.submissionAttempts)
  const submitting = useSelector(form.store, (state) => state.isSubmitting)

  // Set when a submit starts. Disabling the fieldset while submitting drops
  // focus to the page, so the focused element is remembered to put it back.
  const submitFocusRef = useRef<{ element: HTMLElement | null } | null>(null)

  useEffect(() => {
    if (submitting) return
    if (attempts === 0 && submitFocusRef.current === null) return
    const frame = requestAnimationFrame(() => {
      const root = formRef.current
      if (!root) return
      const pending = submitFocusRef.current
      submitFocusRef.current = null
      if (focusFirstInvalidField(root)) return
      const element = pending?.element
      if (!element?.isConnected || element.matches(':disabled')) return
      const active = document.activeElement
      if (active === null || active === document.body) element.focus()
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [attempts, submitting])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.stopPropagation()
    if (form.state.isSubmitting) return
    const active = document.activeElement
    submitFocusRef.current = {
      element:
        active instanceof HTMLElement && formRef.current?.contains(active)
          ? active
          : null,
    }
    clearServerErrors(form)
    form.handleSubmit().catch(() => {
      applyServerErrors(form, {
        form: 'Could not submit. Your entries were kept.',
        fields: {},
      })
    })
  }

  return (
    <form
      ref={formRef}
      noValidate
      method="post"
      className={className}
      onChange={() => {
        clearServerErrors(form)
      }}
      onSubmit={handleSubmit}
    >
      {children}
    </form>
  )
}

export interface FormFieldsetProps {
  legend?: string
  className?: string
  children: ReactNode
}

export function FormFieldset({
  legend,
  className,
  children,
}: FormFieldsetProps) {
  const form = useFormContext()
  const submitting = useSelector(form.store, (state) => state.isSubmitting)

  return (
    <fieldset
      disabled={submitting}
      className={cn('grid gap-layout-md', className)}
    >
      {legend !== undefined && <legend className="sr-only">{legend}</legend>}
      {children}
    </fieldset>
  )
}
