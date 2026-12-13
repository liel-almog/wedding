import { useSelector } from '@tanstack/react-form'
import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'
import { useFormContext } from './form-context'

export interface SubmitButtonProps {
  children: ReactNode
  pendingChildren?: ReactNode
}

export function SubmitButton({ children, pendingChildren }: SubmitButtonProps) {
  const form = useFormContext()
  const submitting = useSelector(form.store, (state) => state.isSubmitting)

  return (
    <Button
      type="submit"
      disabled={submitting}
      aria-busy={submitting || undefined}
    >
      {submitting && pendingChildren !== undefined ? pendingChildren : children}
    </Button>
  )
}
