import { FieldDescription, FieldError } from '../ui/field'

interface FieldErrorProps {
  id: string
  description?: string
  message?: string
}

export function CustomFieldError({
  id,
  description,
  message,
}: FieldErrorProps) {
  if (message) {
    return <FieldError id={id}>{message}</FieldError>
  }

  if (description) {
    return <FieldDescription id={id}>{description}</FieldDescription>
  }

  return null
}
