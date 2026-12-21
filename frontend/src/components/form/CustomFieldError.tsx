import { FieldDescription, FieldError } from '../ui/field'
import { useFieldContext } from './form-context'

interface FieldErrorProps {
  id: string
  description?: string
}

export function CustomFieldError({ id, description }: FieldErrorProps) {
  const field = useFieldContext()

  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid

  if (isInvalid) {
    return <FieldError errors={field.state.meta.errors} />
  }

  if (description) {
    return <FieldDescription id={id}>{description}</FieldDescription>
  }

  return null
}
