import { FieldDescription, FieldError } from '../ui/field'
import { fieldErrors } from './form-context'

interface CustomFieldFooterProps {
  descriptionId: string
  description?: string
  errorId: string
  errors?: any[]
  isInvalid?: boolean
}

export function CustomFieldFooter({
  descriptionId,
  description,
  errorId,
  errors,
  isInvalid,
}: CustomFieldFooterProps) {
  if (errors?.length && isInvalid) {
    return <FieldError id={errorId} errors={fieldErrors(errors)} />
  }

  if (description) {
    return <FieldDescription id={descriptionId}>{description}</FieldDescription>
  }

  return null
}
