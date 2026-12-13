import { useSelector } from '@tanstack/react-form'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { controlClass } from './field-styles'
import { FieldShell } from './field-shell'
import type { FormTextValue } from './field-shell'
import { useFieldContext } from './form-context'

export interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'id'
  | 'name'
  | 'value'
  | 'defaultValue'
  | 'checked'
  | 'onChange'
  | 'onBlur'
  | 'className'
  | 'children'
  | 'type'
  | 'aria-invalid'
  | 'aria-describedby'
  | 'aria-required'
  | 'aria-busy'
> {
  label: ReactNode
  description?: ReactNode
  required?: boolean
  type?: 'text' | 'tel' | 'email' | 'search' | 'url'
}

export function TextField({
  label,
  description,
  required,
  type = 'text',
  ...inputProps
}: TextFieldProps) {
  const field = useFieldContext<FormTextValue>()
  const value = useSelector(field.store, (state) => state.value)

  return (
    <FieldShell label={label} description={description} required={required}>
      {(control) => (
        <input
          {...inputProps}
          {...control}
          type={type}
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
