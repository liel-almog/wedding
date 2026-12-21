import { FieldDescription, FieldError } from '../ui/field'

interface CustomFieldFooterProps {
  descriptionId: string
  description?: string
  errorId: string
  errors?: any[]
}

export function CustomFieldFooter({
  descriptionId,
  description,
  errorId,
  errors,
}: CustomFieldFooterProps) {
  if (errors?.length) {
    return <FieldError id={errorId} errors={errors} />
  }

  if (description) {
    return <FieldDescription id={descriptionId}>{description}</FieldDescription>
  }

  return null
}
