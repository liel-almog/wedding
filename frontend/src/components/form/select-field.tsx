import { useSelector } from '@tanstack/react-form'
import type { ReactNode } from 'react'
import { controlClass } from './field-styles'
import { FieldShell } from './field-shell'
import type { FormTextValue } from './field-shell'
import { useFieldContext } from './form-context'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectFieldProps {
  label: ReactNode
  description?: ReactNode
  required?: boolean
  options: readonly SelectOption[]
  placeholder?: string
  autoComplete?: string
}

export function SelectField({
  label,
  description,
  required,
  options,
  placeholder,
  autoComplete,
}: SelectFieldProps) {
  const field = useFieldContext<FormTextValue>()
  const value = useSelector(field.store, (state) => state.value)

  return (
    <FieldShell label={label} description={description} required={required}>
      {(control) => (
        <select
          {...control}
          autoComplete={autoComplete}
          required={required}
          value={value ?? ''}
          onChange={(event) => {
            field.handleChange(event.target.value)
          }}
          className={controlClass}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  )
}
