import { mergeProps } from '@base-ui/react/merge-props'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { CustomFieldError } from './CustomFieldError'
import { inputClass, useControl, useFieldContext } from './form-context'
import type { ControlProps } from './form-context'
import { FieldLabel } from '../ui/field'

interface SelectFieldProps<T extends string> extends ControlProps<
  'select',
  'multiple'
> {
  options: Record<string, T>
  placeholder?: string
  labels?: Partial<Record<NoInfer<T>, string>>
}

export function SelectField<T extends string>(props: SelectFieldProps<T>) {
  const field = useFieldContext<T>()
  const isInvalid = field.state.meta.isBlurred && !field.state.meta.isValid
  const { label, control, feedback, rest } = useControl<T, typeof props>(
    props,
    isInvalid,
  )

  const { className, options, placeholder, labels, ...userProps } = rest
  const entries = Object.entries<T>(options)

  const fieldProps: ComponentProps<'select'> = {
    ...control,
    value: field.state.value,
    onChange: (event) => {
      const option = entries.find(([, value]) => value === event.target.value)
      if (option) field.handleChange(option[1])
    },
  }

  const mergedProps = mergeProps<'select'>(fieldProps, userProps)

  return (
    <div className="grid gap-layout-xxs">
      <FieldLabel htmlFor={control.id}>{label}</FieldLabel>
      <select {...mergedProps} className={cn(inputClass, className)}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {entries.map(([text, value]) => (
          <option key={value} value={value}>
            {labels?.[value] ?? text}
          </option>
        ))}
      </select>
      <CustomFieldError {...feedback} />
    </div>
  )
}
