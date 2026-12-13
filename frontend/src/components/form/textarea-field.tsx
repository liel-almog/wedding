import { useSelector } from '@tanstack/react-form'
import type { ReactNode, TextareaHTMLAttributes } from 'react'
import { controlClass } from './field-styles'
import { FieldShell } from './field-shell'
import type { FormTextValue } from './field-shell'
import { useFieldContext } from './form-context'

export interface TextAreaFieldProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  | 'id'
  | 'name'
  | 'value'
  | 'defaultValue'
  | 'checked'
  | 'onChange'
  | 'onBlur'
  | 'className'
  | 'children'
  | 'aria-invalid'
  | 'aria-describedby'
  | 'aria-required'
  | 'aria-busy'
> {
  label: ReactNode
  description?: ReactNode
  required?: boolean
}

export function TextAreaField({
  label,
  description,
  required,
  ...textareaProps
}: TextAreaFieldProps) {
  const field = useFieldContext<FormTextValue>()
  const value = useSelector(field.store, (state) => state.value)

  return (
    <FieldShell label={label} description={description} required={required}>
      {(control) => (
        <textarea
          rows={3}
          dir="auto"
          {...textareaProps}
          {...control}
          required={required}
          value={value ?? ''}
          onChange={(event) => {
            field.handleChange(event.target.value)
          }}
          className={controlClass}
        />
      )}
    </FieldShell>
  )
}
