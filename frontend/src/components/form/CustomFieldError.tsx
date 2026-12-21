import { FieldDescription, FieldError } from '../ui/field'

interface CustomFieldFooterProps {
  id: string
  description?: string
  errors?: any[]
}

export function CustomFieldFooter({
  id,
  description,
  errors,
}: CustomFieldFooterProps) {
  if (errors?.length) {
    return <FieldError id={id} errors={errors} />
  }

  if (description) {
    return <FieldDescription id={id}>{description}</FieldDescription>
  }

  return null
}
