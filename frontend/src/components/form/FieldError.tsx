interface FieldErrorProps {
  id: string
  message?: string
  description?: string
}

export function FieldError({ id, message, description }: FieldErrorProps) {
  if (message) {
    return (
      <p id={id} role="alert" className="text-caption text-danger">
        {message}
      </p>
    )
  }

  if (description) {
    return (
      <p id={id} className="text-caption">
        {description}
      </p>
    )
  }

  return null
}
