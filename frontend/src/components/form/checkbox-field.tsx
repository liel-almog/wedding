import { useSelector } from '@tanstack/react-form'
import type { ReactNode } from 'react'
import { FieldError, useFieldControl } from './field-shell'
import {
  checkboxClass,
  checkboxLabelClass,
  fieldClass,
  fieldDescriptionClass,
} from './field-styles'
import { useFieldContext } from './form-context'

export interface CheckboxFieldProps {
  label: ReactNode
  description?: ReactNode
}

export function CheckboxField({ label, description }: CheckboxFieldProps) {
  const field = useFieldContext<boolean | undefined>()
  const value = useSelector(field.store, (state) => state.value)
  const hasDescription = description !== undefined && description !== null
  const { props, ids, errorMessage } = useFieldControl({ hasDescription })

  return (
    <div className={fieldClass}>
      <label className={checkboxLabelClass}>
        <input
          {...props}
          type="checkbox"
          checked={value === true}
          onChange={(event) => {
            field.handleChange(event.target.checked)
          }}
          className={checkboxClass}
        />
        {label}
      </label>
      {errorMessage === '' ? (
        hasDescription ? (
          <p id={ids.description} className={fieldDescriptionClass}>
            {description}
          </p>
        ) : null
      ) : (
        <FieldError id={ids.error} message={errorMessage} />
      )}
    </div>
  )
}
